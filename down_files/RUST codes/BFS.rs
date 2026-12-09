// Breadth-First Search (BFS) on the 12-Node City Map Graph in Rust

use std::collections::VecDeque;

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
    let mut queue = VecDeque::new();
    let mut visited = vec![false; 12];
    let mut parent: Vec<Option<usize>> = vec![None; 12];

    visited[start] = true;
    queue.push_back(start);

    println!("=== BFS ({} -> {}) ===", NAMES[start], NAMES[goal]);
    while let Some(u) = queue.pop_front() {
        println!("Visiting {}", NAMES[u]);
        if u == goal {
            break;
        }
        for &(v, _) in &adj[u] {
            if !visited[v] {
                visited[v] = true;
                parent[v] = Some(u);
                queue.push_back(v);
            }
        }
    }

    let mut path_idx = Vec::new();
    let mut cur = Some(goal);
    while let Some(node) = cur {
        path_idx.push(node);
        cur = parent[node];
    }
    path_idx.reverse();

    let mut road_cost = 0;
    for w in path_idx.windows(2) {
        if let Some(&(_, c)) = adj[w[0]].iter().find(|&&(to, _)| to == w[1]) {
            road_cost += c;
        }
    }
    let labels: Vec<&str> = path_idx.iter().map(|&i| NAMES[i]).collect();
    println!("Fewest-Hop Path: {}\nHops: {} | Road Cost: {}", labels.join(" -> "), labels.len() - 1, road_cost);
}
