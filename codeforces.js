(function () {
  // Injecting filter button in the page header
  const header = document.querySelector(".contestList, .problems")?.parentNode;
  if (!header) return;

  const btn = document.createElement("button");
  btn.innerText = "Filter Problems";
  btn.id = "cf-filter-btn";
  header.prepend(btn);

  const cfTags = [
    "implementation",
    "greedy",
    "dp",
    "math",
    "graphs",
    "data structures",
    "brute force",
    "sortings",
    "binary search",
    "constructive algorithms",
    "dfs and similar",
    "trees",
    "number theory",
    "strings",
    "combinatorics",
    "two pointers",
    "bitmasks",
    "geometry",
    "probabilities",
    "shortest paths",
    "divide and conquer",
    "games",
    "flows",
    "interactive",
    "hashing",
  ];

  const panel = document.createElement("div");
  panel.id = "cf-filter-panel";
  panel.innerHTML = `
    <h3>Filter Problems</h3>
    <label>Division:
      <select id="filter-div">
        <option value="All">All</option>
        <option value="Div. 1">Div1</option>
        <option value="Div. 1 + Div. 2">Div1 + Div2</option>
        <option value="Div. 2">Div2</option>
        <option value="Div. 3">Div3</option>
        <option value="Div. 4">Div4</option>
      </select>
    </label>

    <label>Rating:
      <input type="number" id="filter-min" placeholder="min">
      <input type="number" id="filter-max" placeholder="max">
    </label>

    <label>Tags:</label>
    <div id="filter-tags" style="max-height: 150px; overflow-y: auto; border: 1px solid #ccc; padding: 5px;">
      ${cfTags
        .map(
          (tag) =>
            `<label style="display:inline-block; margin:4px;">
              <input type="checkbox" value="${tag}"> ${tag}
            </label>`
        )
        .join("")}
    </div>

    <label>Letter:
      <select id="filter-letter">
        <option value="">Any</option>
        <option>A</option><option>B</option><option>C</option><option>D</option><option>E</option><option>F</option><option>G</option>
      </select>
    </label>

    <label>Time:
      <select id="filter-time">
        <option value="">Any</option>
        <option value="lastWeek">Last Week</option>
        <option value="lastMonth">Last Month</option>
        <option value="lastYear">Last Year</option>
      </select>
    </label>

    <button id="apply-filters">Apply</button>
    <div id="filter-results"></div>
  `;
  panel.style.display = "none";
  header.prepend(panel);

  btn.addEventListener("click", () => {
    panel.style.display = panel.style.display === "none" ? "block" : "none";
  });

  document
    .getElementById("apply-filters")
    .addEventListener("click", async () => {
      const div = document.getElementById("filter-div").value;
      const minRating =
        parseInt(document.getElementById("filter-min").value) || null;
      const maxRating =
        parseInt(document.getElementById("filter-max").value) || null;
      const letter = document.getElementById("filter-letter").value;
      const time = document.getElementById("filter-time").value;

      const tags = Array.from(
        document.querySelectorAll("#filter-tags input:checked")
      ).map((cb) => cb.value);

      // Fetching problems ...
      const res = await fetch("https://codeforces.com/api/problemset.problems");
      const data = await res.json();
      if (data.status !== "OK") return alert("Error fetching problems");

      const contestsRes = await fetch(
        "https://codeforces.com/api/contest.list"
      );
      const contestsData = await contestsRes.json();
      const contests = contestsData.result;

      const problems = data.result.problems;

      // Apply filters
      const filtered = problems.filter((p) => {
        const contest = contests.find((c) => c.id === p.contestId);
        if (!contest) return false;

        let ok = true;
        if (div !== "All") ok = ok && contest.name.includes(div);
        if (minRating) ok = ok && p.rating >= minRating;
        if (maxRating) ok = ok && p.rating <= maxRating;
        if (tags.length > 0)
          ok = ok && tags.every((tag) => p.tags.includes(tag));
        if (letter) ok = ok && p.index === letter;

        if (time) {
          const contestDate = new Date(contest.startTimeSeconds * 1000);
          const now = new Date();
          const diffDays = (now - contestDate) / (1000 * 60 * 60 * 24);
          if (time === "lastWeek") ok = ok && diffDays <= 7;
          if (time === "lastMonth") ok = ok && diffDays <= 30;
          if (time === "lastYear") ok = ok && diffDays <= 365;
        }

        return ok;
      });

      // Show results
      const resultsDiv = document.getElementById("filter-results");
      resultsDiv.innerHTML =
        `<h4>${filtered.length} problems found</h4>` +
        filtered
          .map(
            (p) =>
              `<a href="https://codeforces.com/contest/${p.contestId}/problem/${
                p.index
              }" 
              target="_blank">${p.contestId}${p.index} - ${p.name} [${
                p.rating || "?"
              }]</a>`
          )
          .join("<br>");
    });
})();
