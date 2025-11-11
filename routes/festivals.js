// import { Router } from "express";
// import { readfile } from "fs/promises";
// import path from "path";
// import { fileURLToPath } from "url";

// const router = Router();

// const __filename = fileURLToPath(import.meta.url);
// const __dirname = path.dirname(__filename);

// const DATA_DIR = path.join(__dirname, "..", data);

// function loadData() {
//   const file = readFile(path.join(DATA_DIR, "2025.json"), utf8);
//   return JSON.parse(file);
// }

// router.get("/:year", async (req, res) => {
//   try {
//     const year = req.params.year;
//     const data = await loadData();
//     if (!data[year]) return res.status(404).json({ error: "Year not found" });
//     return res.json(data[year]);
//   } catch {
//     console.error(err);
//     return res.status(500).json({ error: "Internal server error" });
//   }
// });

// router.get("/:year/all_india", async (req, res) => {
//   try {
//     const year = req.params.year;
//     const data = await loadData();
//     if (!data[year] || !data[year].all_india)
//       return res.status(404).json({ error: "No all_india data" });
//     return res.json(data[year].all_india);
//   } catch (err) {
//     return res.status(500).json({ error: "Internal server error", err });
//   }
// });

// // GET /festivals/:year/state/:stateName  -> returns array for a specific state
// router.get("/:year/state/:state", async (req, res) => {
//   try {
//     const year = req.params.year;
//     const state = req.params.state;
//     const data = await loadData();
//     if (!data[year] || !data[year].state_festivals)
//       return res.status(404).json({ error: "No state festival data" });

//     // Match state case-insensitively
//     const states = Object.keys(data[year].state_festivals);
//     const matched = states.find((s) => s.toLowerCase() === state.toLowerCase());
//     if (!matched) return res.status(404).json({ error: "State not found" });

//     return res.json(data[year].state_festivals[matched]);
//   } catch (err) {
//     console.error(err);
//     return res.status(500).json({ error: "Internal server error" });
//   }
// });

// router.get("/:year/date/:date", async (req, res) => {
//   try {
//     const { year, date } = req.params;
//     const data = await loadData();
//     if (!data[year]) return res.status(404).json({ error: "year not found" });

//     const results = [];

//     (data[year].all_india || []).forEach((f) => {
//       if (f.date === date) results.push({ ...f, scope: "all_india" });
//     });

//     const states = data[year].state_festivals || {};

//     for (const [stateName, arr] of Object.entries(states)) {
//       arr.forEach((f) => {
//         if (f.date === date)
//           results.push({ ...f, scope: "state", state: stateName });
//       });
//     }
//     return res.json(results);
//   } catch {
//     console.error(err);
//     return res.status(500).json({ error: "Internal server error" });
//   }
// });

// export default router;

// routes/festivals.js
import { Router } from "express";
import { readFile } from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const router = Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// NOTE: 'data' must be a string here
const DATA_DIR = path.join(__dirname, "..", "data");

// loadData should be async and await readFile
async function loadData() {
  const file = await readFile(path.join(DATA_DIR, "2025.json"), "utf8");
  return JSON.parse(file);
}

router.get("/:year", async (req, res) => {
  try {
    const year = req.params.year;
    const data = await loadData();
    if (!data[year]) return res.status(404).json({ error: "Year not found" });
    return res.json(data[year]);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/:year/all_india", async (req, res) => {
  try {
    const year = req.params.year;
    const data = await loadData();
    if (!data[year] || !data[year].all_india)
      return res.status(404).json({ error: "No all_india data" });
    return res.json(data[year].all_india);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

// GET /festivals/:year/state/:stateName  -> returns array for a specific state
router.get("/:year/state/:state", async (req, res) => {
  try {
    const year = req.params.year;
    const state = req.params.state;
    const data = await loadData();
    if (!data[year] || !data[year].state_festivals)
      return res.status(404).json({ error: "No state festival data" });

    // Match state case-insensitively
    const states = Object.keys(data[year].state_festivals);
    const matched = states.find((s) => s.toLowerCase() === state.toLowerCase());
    if (!matched) return res.status(404).json({ error: "State not found" });

    return res.json(data[year].state_festivals[matched]);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/:year/date/:date", async (req, res) => {
  try {
    const { year, date } = req.params;
    const data = await loadData();
    if (!data[year]) return res.status(404).json({ error: "Year not found" });

    const results = [];

    (data[year].all_india || []).forEach((f) => {
      if (f.date === date) results.push({ ...f, scope: "all_india" });
    });

    const states = data[year].state_festivals || {};

    for (const [stateName, arr] of Object.entries(states)) {
      arr.forEach((f) => {
        if (f.date === date)
          results.push({ ...f, scope: "state", state: stateName });
      });
    }
    return res.json(results);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
