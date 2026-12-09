// Iterative Deepening DFS (IDDFS) on the 12-Node City Map Graph in Rust

const NAMES: [&str; 12] = ["N1","N2","N3","N4","N5","N6","N7","N8","N9","N10","N11","N12"];
const EDGES: [(usize, usize, i32); 20] = [
    (0,1,4),(1,2,6),(2,3,5),(0,4,3),(1,5,5),(2,6,4),(3,7,6),
    (4,5,2),(5,6,7),(6,7,3),(4,8,6),(5,9,4),(6,10,5),(7,11,4),
    (8,9,3),(9,10,4),(10,11,2),(1,4,6),(5,10,8),(2,7,9),
];

fn dls(
    u: usize,
    goal: usize,
    limit: usize,
    adj: &[Vec<(usize, i32)>],
    on_path: &mut [bool],
    path: &mut Vec<usize>,
) -> bool {
    path.push(u);
    on_path[u] = true;
    if u == goal {
        return true;
    }
    if limit > 0 {
        for &(v, _) in &adj[u] {
            if !on_path[v] && dls(v, goal, limit - 1, adj, on_path, path) {
                return true;
            }
        }
    }
    on_path[u] = false;
    path.pop();
    false
}

fn main() {
    let mut adj = vec![Vec::new(); 12];
    for &(u, v, w) in &EDGES {
        adj[u].push((v, w));
        adj[v].push((u, w));
    }

    let start = 0usize;
    let goal = 11usize;
    println!("=== IDDFS ({} -> {}) ===", NAMES[start], NAMES[goal]);

    for limit in 0..12 {
        let mut on_path = vec![false; 12];
        let mut path = Vec::new();
        println!("Trying depth limit {}...", limit);
        if dls(start, goal, limit, &adj, &mut on_path, &mut path) {
            let mut cost = 0;
            for w in path.windows(2) {
                if let Some(&(_, c)) = adj[w[0]].iter().find(|&&(to, _)| to == w[1]) {
                    cost += c;
                }
            }
            let labels: Vec<&str> = path.iter().map(|&i| NAMES[i]).collect();
            println!("Found at limit {}! Path: {}\nRoad Cost: {}", limit, labels.join(" -> "), cost);
            break;
        }
    }
}
