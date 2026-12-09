// Greedy Best-First Search on the 12-Node City Map Graph in Rust

const NAMES: [&str; 12] = ["N1","N2","N3","N4","N5","N6","N7","N8","N9","N10","N11","N12"];
const COORDS: [(f64, f64); 12] = [
    (90.0, 90.0),   (255.0, 70.0),  (450.0, 80.0),  (655.0, 95.0),
    (115.0, 230.0), (290.0, 210.0), (475.0, 225.0), (675.0, 240.0),
    (135.0, 375.0), (320.0, 365.0), (510.0, 380.0), (680.0, 365.0),
];
const EDGES: [(usize, usize, i32); 20] = [
    (0,1,4),(1,2,6),(2,3,5),(0,4,3),(1,5,5),(2,6,4),(3,7,6),
    (4,5,2),(5,6,7),(6,7,3),(4,8,6),(5,9,4),(6,10,5),(7,11,4),
    (8,9,3),(9,10,4),(10,11,2),(1,4,6),(5,10,8),(2,7,9),
];

fn heuristic(u: usize, goal: usize) -> f64 {
    let dx = COORDS[u].0 - COORDS[goal].0;
    let dy = COORDS[u].1 - COORDS[goal].1;
    (dx * dx + dy * dy).sqrt() / 110.0
}

fn main() {
    let mut adj = vec![Vec::new(); 12];
    for &(u, v, w) in &EDGES {
        adj[u].push((v, w));
        adj[v].push((u, w));
    }

    let start = 0usize;
    let goal = 11usize;
    let mut open = vec![false; 12];
    let mut closed = vec![false; 12];
    let mut parent: Vec<Option<usize>> = vec![None; 12];
    open[start] = true;

    println!("=== Greedy Best-First Search ({} -> {}) ===", NAMES[start], NAMES[goal]);
    loop {
        let mut best_u = None;
        let mut best_h = f64::INFINITY;
        for i in 0..12 {
            if open[i] && !closed[i] {
                let h = heuristic(i, goal);
                if h < best_h {
                    best_h = h;
                    best_u = Some(i);
                }
            }
        }
        let u = match best_u {
            Some(node) => node,
            None => break,
        };
        open[u] = false;
        closed[u] = true;
        println!("Expanding {} (h={:.2})", NAMES[u], best_h);
        if u == goal {
            break;
        }
        for &(v, _) in &adj[u] {
            if !closed[v] && !open[v] {
                open[v] = true;
                parent[v] = Some(u);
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

    let mut cost = 0;
    for w in path_idx.windows(2) {
        if let Some(&(_, c)) = adj[w[0]].iter().find(|&&(to, _)| to == w[1]) {
            cost += c;
        }
    }
    let labels: Vec<&str> = path_idx.iter().map(|&i| NAMES[i]).collect();
    println!("Greedy Path: {}\nRoad Cost: {}", labels.join(" -> "), cost);
}
