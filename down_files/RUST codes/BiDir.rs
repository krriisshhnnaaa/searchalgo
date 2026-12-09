// Bidirectional Search on the 12-Node City Map Graph in Rust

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
    let mut fq = VecDeque::from([start]);
    let mut bq = VecDeque::from([goal]);
    let mut fvis = vec![false; 12];
    let mut bvis = vec![false; 12];
    let mut fpar: Vec<Option<usize>> = vec![None; 12];
    let mut bpar: Vec<Option<usize>> = vec![None; 12];
    fvis[start] = true;
    bvis[goal] = true;

    let mut meet = None;
    println!("=== Bidirectional Search ({} <-> {}) ===", NAMES[start], NAMES[goal]);

    while !fq.is_empty() && !bq.is_empty() && meet.is_none() {
        if let Some(u) = fq.pop_front() {
            println!("Forward visiting {}", NAMES[u]);
            for &(v, _) in &adj[u] {
                if !fvis[v] {
                    fvis[v] = true;
                    fpar[v] = Some(u);
                    fq.push_back(v);
                    if bvis[v] {
                        meet = Some(v);
                        break;
                    }
                }
            }
        }
        if meet.is_some() {
            break;
        }
        if let Some(w) = bq.pop_front() {
            println!("Backward visiting {}", NAMES[w]);
            for &(v, _) in &adj[w] {
                if !bvis[v] {
                    bvis[v] = true;
                    bpar[v] = Some(w);
                    bq.push_back(v);
                    if fvis[v] {
                        meet = Some(v);
                        break;
                    }
                }
            }
        }
    }

    if let Some(m) = meet {
        let mut left = Vec::new();
        let mut cur = Some(m);
        while let Some(n) = cur {
            left.push(n);
            cur = fpar[n];
        }
        left.reverse();

        cur = bpar[m];
        while let Some(n) = cur {
            left.push(n);
            cur = bpar[n];
        }

        let mut cost = 0;
        for w in left.windows(2) {
            if let Some(&(_, c)) = adj[w[0]].iter().find(|&&(to, _)| to == w[1]) {
                cost += c;
            }
        }
        let labels: Vec<&str> = left.iter().map(|&i| NAMES[i]).collect();
        println!("Frontiers met at {}!\nPath: {}\nRoad Cost: {}", NAMES[m], labels.join(" -> "), cost);
    }
}
