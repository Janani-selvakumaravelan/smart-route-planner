// === 1. Graph Representation (Real Cities) ===
const graph = {
  'Delhi':     { 'Noida': 12, 'Gurgaon': 18 },
  'Noida':     { 'Delhi': 12, 'Faridabad': 15 },
  'Gurgaon':   { 'Delhi': 18, 'Jaipur': 200 },
  'Faridabad': { 'Noida': 15 },
  'Jaipur':    { 'Gurgaon': 200 }
};

// === 2. Coordinates for Real Cities (lat, lng) ===
const nodeCoords = {
  'Delhi':     [28.6139, 77.2090],
  'Noida':     [28.5355, 77.3910],
  'Gurgaon':   [28.4595, 77.0266],
  'Faridabad': [28.4088, 77.3178],
  'Jaipur':    [26.9124, 75.7873]
};

// === 3. MinHeap (Priority Queue) for Dijkstra ===
class MinHeap {
  constructor() {
    this.heap = [];
  }

  push(node) {
    this.heap.push(node);
    this.bubbleUp(this.heap.length - 1);
  }

  pop() {
    if (this.heap.length <= 1) return this.heap.pop();
    const min = this.heap[0];
    this.heap[0] = this.heap.pop();
    this.bubbleDown(0);
    return min;
  }

  isEmpty() {
    return this.heap.length === 0;
  }

  bubbleUp(idx) {
    while (idx > 0) {
      const parent = Math.floor((idx - 1) / 2);
      if (this.heap[parent][0] <= this.heap[idx][0]) break;
      [this.heap[parent], this.heap[idx]] = [this.heap[idx], this.heap[parent]];
      idx = parent;
    }
  }

  bubbleDown(idx) {
    while (true) {
      let min = idx;
      const left = 2 * idx + 1;
      const right = 2 * idx + 2;

      if (left < this.heap.length && this.heap[left][0] < this.heap[min][0]) {
        min = left;
      }
      if (right < this.heap.length && this.heap[right][0] < this.heap[min][0]) {
        min = right;
      }

      if (min === idx) break;
      [this.heap[min], this.heap[idx]] = [this.heap[idx], this.heap[min]];
      idx = min;
    }
  }
}

// === 4. Dijkstra's Algorithm ===
function dijkstra(graph, start, end) {
  const distances = {};
  const previous = {};
  const visited = new Set();
  const pq = new MinHeap();

  // Initialize
  for (let node in graph) {
    distances[node] = Infinity;
    previous[node] = null;
  }
  distances[start] = 0;
  pq.push([0, start]);

  while (!pq.isEmpty()) {
    const [dist, current] = pq.pop();

    if (visited.has(current)) continue;
    visited.add(current);

    if (current === end) break;

    for (let neighbor in graph[current]) {
      const newDist = distances[current] + graph[current][neighbor];
      if (newDist < distances[neighbor]) {
        distances[neighbor] = newDist;
        previous[neighbor] = current;
        pq.push([newDist, neighbor]);
      }
    }
  }

  // Reconstruct path
  const path = [];
  let at = end;
  while (at && previous[at]) {
    path.unshift(at);
    at = previous[at];
  }
  if (at) path.unshift(at);

  return distances[end] === Infinity
    ? { path: [], distance: null }
    : { path, distance: distances[end] };
}

// === 5. Initialize Map ===
let map;
let routeLine;

function initMap() {
  // Start map centered at Delhi
  map = L.map('map').setView([28.6139, 77.2090], 10);

  // Add OpenStreetMap tiles
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors'
  }).addTo(map);

  // Add markers for all cities
  for (let city in nodeCoords) {
    L.marker(nodeCoords[city])
      .addTo(map)
      .bindPopup(`<b>${city}</b>`);
  }
}

// === 6. Find and Show Route ===
function findRoute() {
  const start = document.getElementById("start").value.trim();
  const end = document.getElementById("end").value.trim();
  const resultDiv = document.getElementById("result");

  // Reset previous route line
  if (routeLine) {
    map.removeLayer(routeLine);
  }

  // Validate input
  if (!graph[start]) {
    resultDiv.innerHTML = `❌ "${start}" is not a valid city. Try: Delhi, Noida, Gurgaon, Faridabad, Jaipur`;
    return;
  }
  if (!graph[end]) {
    resultDiv.innerHTML = `❌ "${end}" is not a valid city. Try: Delhi, Noida, Gurgaon, Faridabad, Jaipur`;
    return;
  }

  const { path, distance } = dijkstra(graph, start, end);

  if (distance === null) {
    resultDiv.innerHTML = "🚫 No path found between these cities!";
    return;
  }

  resultDiv.innerHTML = `✅ <strong>Best Route:</strong> ${path.join(' → ')} | <strong>Distance:</strong> ${distance} km`;

  // Draw the route on the map
  const coords = path.map(city => nodeCoords[city]);
  routeLine = L.polyline(coords, { color: 'darkblue', weight: 6, opacity: 0.8 }).addTo(map);

  // Zoom to show full route
  map.fitBounds(routeLine.getBounds(), { padding: [50, 50] });
}

// === 7. Load Map when page is ready ===
document.addEventListener("DOMContentLoaded", initMap);