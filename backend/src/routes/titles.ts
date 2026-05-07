import { Router } from "express";
import { Title } from "../models/Title.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

function ratingFilterForAge(age: number): Record<string, unknown> {
  if (age < 18) {
    return { $nor: [{ rating: { $regex: /^\s*R\s*$/i } }] };
  }
  return {};
}

router.use(requireAuth);

router.get("/", async (req, res) => {
  try {
    const age = req.auth!.age;
    const page = Math.max(1, parseInt(String(req.query.page || "1"), 10) || 1);
    const pageSize = Math.min(50, Math.max(1, parseInt(String(req.query.pageSize || "15"), 10) || 15));
    const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
    const typeFilter = typeof req.query.type === "string" ? req.query.type.trim() : "";

    const base: Record<string, unknown> = { ...ratingFilterForAge(age) };

    if (typeFilter === "Movie" || typeFilter === "TV Show") {
      base.type = typeFilter;
    }

    let filter: Record<string, unknown> = base;
    if (search) {
      const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter = {
        $and: [
          base,
          {
            $or: [{ title: regex }, { cast: regex }],
          },
        ],
      };
    }

    const total = await Title.countDocuments(filter);
    const items = await Title.find(filter)
      .sort({ title: 1 })
      .skip((page - 1) * pageSize)
      .limit(pageSize)
      .lean();

    res.json({
      items,
      page,
      pageSize,
      total,
      totalPages: Math.ceil(total / pageSize) || 1,
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Failed to list titles" });
  }
});

router.get("/:showId", async (req, res) => {
  try {
    const age = req.auth!.age;
    const { showId } = req.params;
    const doc = await Title.findOne({ show_id: showId }).lean();
    if (!doc) {
      res.status(404).json({ error: "Title not found" });
      return;
    }
    const r = String(doc.rating || "").trim().toUpperCase();
    if (age < 18 && r === "R") {
      res.status(403).json({ error: "This title is restricted for your age" });
      return;
    }
    res.json(doc);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Failed to load title" });
  }
});

export default router;
