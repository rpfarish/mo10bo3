let average_values = [5, 12, 25, 50, 100, 1000];
let ids = ["global", "weighted", "best", "best_weighted"];

function readAverage() {
  let separators = [" +", "="];
  let string = document.getElementById("average").value;
  let times = string.split("Time List:");
  times = times[times.length - 1];
  elements = times
    .replace(/@.*/g, " ")
    .replace(/[\(\)\+\,(\n)]+/g, "")
    .replace(/\[.*,+/g, " ")
    .split(new RegExp(separators.join("|"), "g"));
  for (let i = 0; i < elements.length; i++) {
    if (elements[i].includes(":")) {
      values = elements[i].split(":");
      values[1] =
        Math.round((parseFloat(values[0]) * 60 + parseFloat(values[1])) * 100) /
        100;
      values.shift();
      corrected = values.join("");
      elements[i] = corrected;
    }
  }
  times_array = elements.filter(
    (element) =>
      (!isNaN(element) && element.slice(-1) !== ".") ||
      (element.includes("DNF") && element !== ""),
  );
  console.log(times_array);
  if (times_array[times_array.length - 1] === "") {
    times_array.pop();
  }
  return times_array;
}

function calculateBestOf3Average(times) {
  const groups = [];

  // Split times into groups of 3
  for (let i = 0; i < times.length; i += 3) {
    const group = times.slice(i, i + 3);
    groups.push(group);
  }

  const bestTimes = [];
  let allValidCount = 0;

  // Process each group
  for (const group of groups) {
    // Convert each time to a number, DNF becomes Infinity
    const numericTimes = group.map((time) => {
      if (time.includes("DNF")) {
        return Infinity;
      }
      return parseFloat(time);
    });

    // Check if all times in this group are valid (none are Infinity)
    const allValid = numericTimes.every((time) => time !== Infinity);
    if (allValid && group.length === 3) {
      allValidCount++;
    }

    // Find the best (minimum) time in the group
    const bestTime = Math.min(...numericTimes);

    // Always push the best time, even if it's Infinity (DNF)
    bestTimes.push(bestTime);
  }

  // Calculate average of best times, filtering out Infinity values
  const validBestTimes = bestTimes.filter((time) => time !== Infinity);

  if (validBestTimes.length === 0) {
    return null;
  }

  const average =
    validBestTimes.reduce((sum, time) => sum + time, 0) / validBestTimes.length;

  // Calculate first mean of 10 bo3
  let firstMeanOf10 = null;
  if (bestTimes.length >= 10) {
    const first10 = bestTimes.slice(0, 10);
    const validFirst10 = first10.filter((time) => time !== Infinity);
    if (validFirst10.length > 0) {
      firstMeanOf10 =
        validFirst10.reduce((sum, time) => sum + time, 0) / validFirst10.length;
    }
  }

  // Calculate best mean of 10 bo3 (sliding window)
  let bestMeanOf10 = null;
  let bestMeanOf10Index = null;
  if (bestTimes.length >= 10) {
    for (let i = 0; i <= bestTimes.length - 10; i++) {
      const window = bestTimes.slice(i, i + 10);
      const validWindow = window.filter((time) => time !== Infinity);

      if (validWindow.length > 0) {
        const windowAvg =
          validWindow.reduce((sum, time) => sum + time, 0) / validWindow.length;

        if (bestMeanOf10 === null || windowAvg < bestMeanOf10) {
          bestMeanOf10 = windowAvg;
          bestMeanOf10Index = i;
        }
      }
    }
  }

  return {
    bestTimes: bestTimes,
    validBestTimes: validBestTimes,
    average: average,
    count: validBestTimes.length,
    allValidCount: allValidCount,
    firstMeanOf10: firstMeanOf10,
    bestMeanOf10: bestMeanOf10,
    bestMeanOf10Index: bestMeanOf10Index, // Where the best window starts
  };
}

// Test with your example

function updateStatsDisplay(result) {
  // Helper function to create list items
  function createListItem(label, value, unit = "") {
    const li = document.createElement("li");
    li.textContent = `${label}: ${value}${unit}`;
    return li;
  }

  // Update Global Stats
  const globalStats = document.getElementById("global_stats");
  globalStats.innerHTML = ""; // Clear existing content
  globalStats.appendChild(
    createListItem("Total Bo3 Groups", result.bestTimes.length),
  );
  globalStats.appendChild(createListItem("Valid Bo3 Groups", result.count));
  globalStats.appendChild(
    createListItem("Groups with All Valid Times", result.allValidCount),
  );
  globalStats.appendChild(
    createListItem("Overall Average", result.average.toFixed(2), "s"),
  );

  // Update Weighted Stats (first 10)
  const weightedStats = document.getElementById("weighted_stats");
  weightedStats.innerHTML = "";
  if (result.firstMeanOf10 !== null) {
    weightedStats.appendChild(
      createListItem(
        "First Mean of 10 Bo3",
        result.firstMeanOf10.toFixed(2),
        "s",
      ),
    );
    const first10Valid = result.bestTimes
      .slice(0, 10)
      .filter((t) => t !== Infinity).length;
    weightedStats.appendChild(
      createListItem("Valid Times in First 10", first10Valid),
    );
  } else {
    weightedStats.appendChild(
      createListItem("First Mean of 10 Bo3", "Not enough data"),
    );
  }

  // Update Best Stats
  const bestStats = document.getElementById("best_stats");
  bestStats.innerHTML = "";
  if (result.bestMeanOf10 !== null) {
    bestStats.appendChild(
      createListItem(
        "Best Mean of 10 Bo3",
        result.bestMeanOf10.toFixed(2),
        "s",
      ),
    );
    bestStats.appendChild(
      createListItem("Best Window Starts at Index", result.bestMeanOf10Index),
    );
    const bestWindow = result.bestTimes.slice(
      result.bestMeanOf10Index,
      result.bestMeanOf10Index + 10,
    );
    const bestWindowValid = bestWindow.filter((t) => t !== Infinity).length;
    bestStats.appendChild(
      createListItem("Valid Times in Best Window", bestWindowValid),
    );
  } else {
    bestStats.appendChild(
      createListItem("Best Mean of 10 Bo3", "Not enough data"),
    );
  }

  // Update Best Weighted Stats (you can customize this)
  const bestWeightedStats = document.getElementById("best_weighted_stats");
  bestWeightedStats.innerHTML = "";
  bestWeightedStats.appendChild(
    createListItem(
      "Best Single Time",
      Math.min(...result.validBestTimes).toFixed(2),
      "s",
    ),
  );
  bestWeightedStats.appendChild(
    createListItem(
      "Worst Single Time",
      Math.max(...result.validBestTimes).toFixed(2),
      "s",
    ),
  );
}

// const result = calculateBestOf3Average(times);
// console.log("All best times (including DNF):", result.bestTimes);
// console.log("Valid best times only:", result.validBestTimes);
// console.log("Average of all valid best times:", result.average.toFixed(2));
// console.log("Number of valid groups:", result.count);
// console.log("Groups with all 3 valid times:", result.allValidCount);
// console.log(
//   "\nFirst mean of 10 bo3:",
//   result.firstMeanOf10 ? result.firstMeanOf10.toFixed(2) : "Not enough data",
// );
// console.log(
//   "Best mean of 10 bo3:",
//   result.bestMeanOf10 ? result.bestMeanOf10.toFixed(2) : "Not enough data",
// );
// console.log("Best mean starts at index:", result.bestMeanOf10Index);

function main() {
  let time_list = readAverage();
  let length = time_list.length;
  if (length > 1) {
    console.log("Longer than one");
    let bo3_list = calculateBestOf3Average(time_list);
    console.log(bo3_list);
    updateStatsDisplay(bo3_list);

    // Add chart header
    // let d = document.getElementById("chartContainer");
    // let h = document.createElement("h3");
    // let t = document.createTextNode("Best Weighted mo100 Solve Distribution:");
    // d.appendChild(document.createElement("BR"));
    // h.appendChild(t);
    // d.appendChild(h);
  }
}
