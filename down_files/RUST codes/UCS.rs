// Uniform Cost Search (UCS) on the 12-Node City Map Graph in Rust

use std::cmp::Reverse;
use std::collections::BinaryHeap;

const NAMES: [&str; 12] = ["N1","N2","N3","N4","N5","N6","N7","N8","N9","N10","N11","N12"];
const EDGES: [(usize, usize, i32); 20] = [
    (0,1,4),(1,2,6),(2,3,5),(0,4,3),(1,5,5),(2,6,4),(3,7,6),
    (4,5,2),(5,6,7),(6,7,3),(4,8,6),(5,9,4),(6,10,5),(7,11,4),
    (8,9,3),(9,10,4),(10,11,2),(1,4,6),(5,10,8),(2,7,9),
];

fn main() {
    let mut adj = vec![Vec::new(); 12];
    for &(u, v, w) in &EDGES {
        adj[u].push((v, w));
        adj[v].push((u, w));
    }

    let start = 0usize;
    let goal = 11usize;
    let mut dist = vec![i32::MAX; 12];
    let mut parent: Vec<Option<usize>> = vec![None; 12];
    let mut explored = vec![false; 12];
    let mut pq = BinaryHeap::new();

    dist[start] = 0;
    pq.push(Reverse((0, start)));

    println!("=== Uniform Cost Search ({} -> {}) ===", NAMES[start], NAMES[goal]);
    while let Some(Reverse((d, u))) = pq.pop() {
        if explored[u] {
            continue;
        }
        explored[u] = true;
        println!("Expanding {} (g={})", NAMES[u], d);
        if u == goal {
            break;
        }
        for &(v, w) in &adj[u] {
            if !explored[v] && d + w < dist[v] {
                dist[v] = d + w;
                parent[v] = Some(u);
                pq.push(Reverse((dist[v], v)));
            }
        }
    }

    let mut path = Vec::new();
    let mut cur = Some(goal);
    while let Some(node) = cur {
        path.push(NAMES[node]);
        cur = parent[node];
    }
    path.reverse();
    println!("Optimal Path: {}\nTotal Cost: {}", path.join(" -> "), dist[goal]);
}
