const nodes = document.querySelectorAll(".node");
const info = document.getElementById("info");
const svg = document.getElementById("lineCanvas");
const diag = document.getElementById("diagram");

// Info panel events
nodes.forEach((n) => {
  n.addEventListener("mouseenter", () => activate(n));
  n.addEventListener("mouseleave", () => {
    if (!n.classList.contains("active")) resetInfo();
  });
  n.addEventListener("click", () => activate(n));
});
function activate(n) {
  nodes.forEach((x) => x.classList.remove("active"));
  n.classList.add("active");
  info.innerHTML = n.dataset.info;
}
function resetInfo() {
  info.innerHTML =
    "<h2>Component Info</h2><p>Hover or click any box for detail.</p>";
}
function nodeReady(A, B) {
  return A && B && A.offsetParent && B.offsetParent;
}

// Main flow: vertical cyan arrow
function drawMain(a, b) {
  const A = document.querySelector(`.${a}`),
    B = document.querySelector(`.${b}`);
  if (!nodeReady(A, B)) return;
  const rA = A.getBoundingClientRect(),
    rB = B.getBoundingClientRect(),
    rD = diag.getBoundingClientRect();
  const sx = rA.left + rA.width / 2 - rD.left,
    sy = rA.bottom - rD.top;
  const ex = rB.left + rB.width / 2 - rD.left,
    ey = rB.top - rD.top;
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", `M${sx},${sy} L${ex},${ey}`);
  path.setAttribute("stroke", "#20d3ed");
  path.setAttribute("stroke-width", 5.2);
  path.setAttribute("fill", "none");
  path.setAttribute("marker-end", "url(#arrow-main)");
  svg.appendChild(path);
}
// Elbow for left/right subnodes
function drawElbow(
  a,
  b,
  side = "right",
  offset = 54,
  color = "#febf68",
  width = 3.0,
  dash = "7,6",
  arrowId = "arrow-sub"
) {
  const A = document.querySelector(`.${a}`),
    B = document.querySelector(`.${b}`);
  if (!nodeReady(A, B)) return;
  const rA = A.getBoundingClientRect(),
    rB = B.getBoundingClientRect(),
    rD = diag.getBoundingClientRect();
  let ax, ay, bx, by, midX;
  if (side === "left") {
    (ax = rA.left - rD.left), (ay = rA.top + rA.height / 2 - rD.top);
    (bx = rB.right - rD.left), (by = rB.top + rB.height / 2 - rD.top);
    midX = Math.min(ax - offset, bx + offset / 2);
    var points = [
      [ax, ay],
      [midX, ay],
      [midX, by],
      [bx, by],
    ];
  } else {
    (ax = rA.right - rD.left), (ay = rA.top + rA.height / 2 - rD.top);
    (bx = rB.left - rD.left), (by = rB.top + rB.height / 2 - rD.top);
    midX = Math.max(ax + offset, bx - offset / 2);
    var points = [
      [ax, ay],
      [midX, ay],
      [midX, by],
      [bx, by],
    ];
  }
  const pathStr = points
    .map((p, i) => (i === 0 ? `M${p[0]},${p[1]}` : `L${p[0]},${p[1]}`))
    .join(" ");
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", pathStr);
  path.setAttribute("stroke", color);
  path.setAttribute("stroke-width", width);
  path.setAttribute("stroke-dasharray", dash);
  path.setAttribute("fill", "none");
  path.setAttribute("marker-end", `url(#${arrowId})`);
  svg.appendChild(path);
}
// MULTI-ELBOW: for custom route (top, left, top, left, ...), e.g., Deoptimizer->Ignition
function drawMultiElbow(a, b) {
  const A = document.querySelector(`.${a}`),
    B = document.querySelector(`.${b}`);
  if (!nodeReady(A, B)) return;
  const rA = A.getBoundingClientRect(),
    rB = B.getBoundingClientRect(),
    rD = diag.getBoundingClientRect();
  // Start at bottom center/right of Deoptimizer; step up, left, up, left, up to Ignition
  const startX = rA.left + rA.width / 2 - rD.left,
    startY = rA.top + rA.height / 2 - rD.top, // Use mid for more flexibility
    targetX = rB.left + rB.width / 2 - rD.left,
    targetY = rB.top + rB.height / 2 - rD.top;
  // Distances chosen to clear all other nodes; adapt if your grid is denser or wider
  const stepY1 = startY - 90;
  const stepX1 = startX - 90;
  const stepY2 = stepY1 - 0;
  const stepX2 = targetX + 150;
  const finalY = targetY;
  const points = [
    [startX, startY - 30],
    [startX, stepY1], // 1. up
    [stepX1, stepY1], // 2. left
    [stepX1, stepY2], // 3. up
    [stepX2, stepY2], // 4. left further
    [stepX2, finalY], // 5. up/down to target y
    [targetX + 90, finalY], // 6. right into ignition node
  ];
  const pathStr = points
    .map((p, i) => (i === 0 ? `M${p[0]},${p[1]}` : `L${p[0]},${p[1]}`))
    .join(" ");
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", pathStr);
  path.setAttribute("stroke", "#e84a5d");
  path.setAttribute("stroke-width", 4.4);
  path.setAttribute("stroke-dasharray", "7,6");
  path.setAttribute("fill", "none");
  path.setAttribute("marker-end", "url(#arrow-feedback)");
  svg.appendChild(path);
}

function drawAll() {
  svg.innerHTML = `
    <defs>
      <marker id="arrow-main" markerWidth="34" markerHeight="22" refX="25" refY="11" orient="auto" markerUnits="userSpaceOnUse">
        <polygon points="2 3,32 11,2 19" fill="#20d3ed" stroke="#19343d" stroke-width="2"/>
      </marker>
      <marker id="arrow-sub" markerWidth="19" markerHeight="13" refX="14" refY="6.5" orient="auto" markerUnits="userSpaceOnUse">
        <polygon points="2 2,19 6.5,2 12" fill="#febf68" stroke="#cfb252" stroke-width="1.1"/>
      </marker>
      <marker id="arrow-feedback" markerWidth="23" markerHeight="18" refX="14" refY="9" orient="auto" markerUnits="userSpaceOnUse">
        <polygon points="10 2,22 9,10 16,2 9" fill="#e84a5d" stroke="#fff" stroke-width="1.2"/>
      </marker>
    </defs>
  `;
  // Main flow
  [
    ["source", "scanner"],
    ["scanner", "parser"],
    ["parser", "ast"],
    ["ast", "ignition"],
    ["ignition", "profiler"],
    ["profiler", "feedback"],
    ["feedback", "turbofan"],
    ["turbofan", "machinecode"],
    ["machinecode", "gc"],
  ].forEach(([a, b]) => drawMain(a, b));

  // Left subnodes
  drawElbow("scanner", "tok-keyword", "left", 48, "#e3a63f");
  drawElbow("parser", "ast-var", "left", 54, "#e3a63f");
  drawElbow("ignition", "ignition-bcgen", "right", 56, "#e3a63f");
  drawElbow("profiler", "icstate", "left", 54, "#e3a63f");
  drawElbow("turbofan", "turbofan-graph", "left", 54, "#e3a63f");
  drawElbow("gc", "gc-young", "left", 54, "#e3a63f");

  // Right subnodes
  drawElbow("scanner", "tok-literal", "right", 52, "#45b2e7");
  drawElbow("ast", "ast-loop", "right", 52, "#45b2e7");
  drawElbow("ignition", "ignition-bcinterp", "right", 54, "#45b2e7");
  drawElbow("profiler", "ic-hot", "right", 52, "#45b2e7");
  drawElbow("turbofan", "opt-inlining", "right", 52, "#45b2e7");
  drawElbow("gc", "gc-old", "right", 54, "#45b2e7");

  // Exception/feedback:
  drawElbow(
    "turbofan",
    "deoptimizer",
    "right",
    134,
    "#e84a5d",
    4.4,
    "7,6",
    "arrow-feedback"
  );
  drawMultiElbow("deoptimizer", "ignition");
  drawElbow(
    "ignition",
    "osr",
    "left",
    134,
    "#8c52ff",
    4,
    "7,6",
    "arrow-feedback"
  );
  drawMain("osr", "turbofan");
}
window.addEventListener("load", drawAll);
window.addEventListener("resize", drawAll);
