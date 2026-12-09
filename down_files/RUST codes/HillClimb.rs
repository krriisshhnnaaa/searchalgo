// Steepest-Ascent Hill Climbing on the 12-Node City Map Graph in Rust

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

    let mut cur = 0usize;
    let goal = 11usize;
    let mut visited = vec![false; 12];
    let mut path = Vec::new();
    let mut total_cost = 0;

    println!("=== Hill Climbing ({} -> {}) ===", NAMES[cur], NAMES[goal]);
    loop {
        visited[cur] = true;
        path.push(NAMES[cur]);
        let cur_h = heuristic(cur, goal);
        println!("At {} (h={:.2})", NAMES[cur], cur_h);
        if cur == goal {
            break;
        }

        let mut best = None;
        let mut best_h = cur_h;
        let mut best_w = 0;
        for &(v, w) in &adj[cur] {
            if !visited[v] {
                let nh = heuristic(v, goal);
                if nh < best_h {
                    best_h = nh;
                    best = Some(v);
                    best_w = w;
                }
            }
        }

        match best {
            Some(next) => {
                total_cost += best_w;
                cur = next;
            }
            None => {
                println!("Halted at local minimum {}!", NAMES[cur]);
                return;
            }
        }
    }

    println!("Path Found: {}\nRoad Cost: {}", path.join(" -> "), total_cost);
}
