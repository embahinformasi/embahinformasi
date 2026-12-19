// Time warp: the scene code keeps its original (Anik) timeline "u"; the new narration timeline is "t". Piecewise-linear, monotone.
const A = [[0,0],[12.3,19.3],[12.8,19.8],[14.96,27.05],[19.65,33.6],[19.98,34.0],[21.95,35.0],[23.35,36.3],[25.0,40.7],[27.0,46.0],[28.5,51.0],[28.97,52.9],[30.32,56.5],[32.45,58.25],[33.75,59.6],[37.55,66.3],[40.3,68.6],[40.5,68.9],[45.9,79.0],[46.4,79.8],[49.15,90.0],[50.75,91.4],[53.4,93.5],[56.0,96.3],[57.05,96.55],[58.35,97.75],[62.3,106.05],[63.6,107.4],[75.0,121.72],[77.8,125.4],[80.3,129.2],[83.0,131.5],[83.4,131.95],[85.9,134.42],[86.6,135.1],[89.2,139.2],[90.0,140.0]];
function interp(x, from, to) {
  if (x <= A[0][from]) return A[0][to] + (x - A[0][from]);
  for (let i = 1; i < A.length; i++) if (x <= A[i][from]) { const a = A[i - 1], b = A[i], k = (x - a[from]) / (b[from] - a[from]); return a[to] + k * (b[to] - a[to]); }
  const l = A[A.length - 1]; return l[to] + (x - l[from]);
}
export const U = t => interp(t, 1, 0);   // new time -> scene time
export const F = u => interp(u, 0, 1);   // scene time -> new time
