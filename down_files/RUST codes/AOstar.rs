// AO* Search on an AND-OR Graph in Rust

struct HyperEdge {
    targets: Vec<usize>,
    edge_cost: i32,
}

struct AONode {
    name: &'static str,
    heuristic: i32,
    terminal: bool,
    solved: bool,
    best_alt: Option<usize>,
    alternatives: Vec<HyperEdge>,
}

fn find_unsolved_tip(graph: &[AONode], u: usize) -> Option<usize> {
    if graph[u].solved || graph[u].terminal {
        return None;
    }
    match graph[u].best_alt {
        None => Some(u),
        Some(idx) => {
            for &child in &graph[u].alternatives[idx].targets {
                if let Some(tip) = find_unsolved_tip(graph, child) {
                    return Some(tip);
                }
            }
            Some(u)
        }
    }
}

fn update_node(graph: &mut [AONode], u: usize) {
    if graph[u].terminal || graph[u].alternatives.is_empty() {
        return;
    }
    let mut best_cost = i32::MAX;
    let mut best_idx = None;
    for (idx, alt) in graph[u].alternatives.iter().enumerate() {
        let mut total = alt.edge_cost;
        for &target in &alt.targets {
            total += graph[target].heuristic;
        }
        if total < best_cost {
            best_cost = total;
            best_idx = Some(idx);
        }
    }
    if let Some(idx) = best_idx {
        graph[u].heuristic = best_cost;
        graph[u].best_alt = Some(idx);
        let all_solved = graph[u].alternatives[idx]
            .targets
            .iter()
            .all(|&t| graph[t].solved);
        graph[u].solved = all_solved;
    }
}

fn print_solution(graph: &[AONode], u: usize, depth: usize) {
    let indent = "  ".repeat(depth);
    let suffix = if graph[u].terminal { ", TERMINAL" } else { "" };
    println!("{}- {} (cost={}{})", indent, graph[u].name, graph[u].heuristic, suffix);
    if let Some(idx) = graph[u].best_alt {
        for &child in &graph[u].alternatives[idx].targets {
            print_solution(graph, child, depth + 1);
        }
    }
}

fn main() {
    let mut graph = vec![
        AONode {
            name: "A", heuristic: 4, terminal: false, solved: false, best_alt: None,
            alternatives: vec![
                HyperEdge { targets: vec![1], edge_cost: 2 },
                HyperEdge { targets: vec![2, 3], edge_cost: 2 },
            ],
        },
        AONode {
            name: "B", heuristic: 2, terminal: false, solved: false, best_alt: None,
            alternatives: vec![HyperEdge { targets: vec![4], edge_cost: 6 }],
        },
        AONode {
            name: "C", heuristic: 1, terminal: false, solved: false, best_alt: None,
            alternatives: vec![HyperEdge { targets: vec![5], edge_cost: 1 }],
        },
        AONode {
            name: "D", heuristic: 2, terminal: false, solved: false, best_alt: None,
            alternatives: vec![HyperEdge { targets: vec![6], edge_cost: 2 }],
        },
        AONode { name: "E", heuristic: 0, terminal: true, solved: true, best_alt: None, alternatives: vec![] },
        AONode { name: "F", heuristic: 0, terminal: true, solved: true, best_alt: None, alternatives: vec![] },
        AONode { name: "G", heuristic: 0, terminal: true, solved: true, best_alt: None, alternatives: vec![] },
    ];

    let mut expanded = vec![false; graph.len()];
    println!("=== AO* Search (AND-OR Graph) ===");

    while !graph[0].solved {
        match find_unsolved_tip(&graph, 0) {
            Some(tip) if !expanded[tip] => {
                expanded[tip] = true;
                println!("Expanding {} (h={})", graph[tip].name, graph[tip].heuristic);
                for _ in 0..graph.len() {
                    for u in (0..graph.len()).rev() {
                        if expanded[u] {
                            update_node(&mut graph, u);
                        }
                    }
                }
            }
            _ => break,
        }
    }

    println!("\nOptimal Solved Graph (total cost = {}):", graph[0].heuristic);
    print_solution(&graph, 0, 0);
}
