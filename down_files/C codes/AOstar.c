/*
 * AO* Search on an AND-OR Graph in C
 * Demonstrates explicit AND/OR hyperedges with bottom-up cost revision.
 */
#include <limits.h>
#include <stdbool.h>
#include <stdio.h>

#define MAX_NODES 8
#define MAX_ALTERNATIVES 4
#define MAX_GROUP_SIZE 3
#define INF 1000000

typedef struct {
    int count;
    int nodes[MAX_GROUP_SIZE];
    int edge_cost;
} HyperEdge;

typedef struct {
    const char *name;
    int heuristic;
    bool terminal;
    bool solved;
    int num_alts;
    HyperEdge alts[MAX_ALTERNATIVES];
    int best_alt;
} AONode;

static AONode graph[MAX_NODES];
static int num_nodes = 0;

static int add_node(const char *name, int h, bool terminal) {
    int id = num_nodes++;
    graph[id].name = name;
    graph[id].heuristic = terminal ? 0 : h;
    graph[id].terminal = terminal;
    graph[id].solved = terminal;
    graph[id].num_alts = 0;
    graph[id].best_alt = -1;
    return id;
}

static void add_or_edge(int u, int v, int cost) {
    HyperEdge *e = &graph[u].alts[graph[u].num_alts++];
    e->count = 1;
    e->nodes[0] = v;
    e->edge_cost = cost;
}

static void add_and_edge(int u, int v1, int v2, int cost) {
    HyperEdge *e = &graph[u].alts[graph[u].num_alts++];
    e->count = 2;
    e->nodes[0] = v1;
    e->nodes[1] = v2;
    e->edge_cost = cost;
}

static void update_node(int u) {
    if (graph[u].terminal || graph[u].num_alts == 0) return;
    int best_cost = INF;
    int best_idx = -1;
    for (int i = 0; i < graph[u].num_alts; i++) {
        HyperEdge *e = &graph[u].alts[i];
        int c = e->edge_cost;
        for (int j = 0; j < e->count; j++) {
            c += graph[e->nodes[j]].heuristic;
        }
        if (c < best_cost) {
            best_cost = c;
            best_idx = i;
        }
    }
    if (best_idx != -1) {
        graph[u].heuristic = best_cost;
        graph[u].best_alt = best_idx;
        bool all_solved = true;
        HyperEdge *best = &graph[u].alts[best_idx];
        for (int j = 0; j < best->count; j++) {
            if (!graph[best->nodes[j]].solved) {
                all_solved = false;
                break;
            }
        }
        graph[u].solved = all_solved;
    }
}

static int find_unsolved_tip(int u) {
    if (graph[u].solved || graph[u].terminal) return -1;
    if (graph[u].best_alt == -1) return u;
    HyperEdge *best = &graph[u].alts[graph[u].best_alt];
    for (int i = 0; i < best->count; i++) {
        int tip = find_unsolved_tip(best->nodes[i]);
        if (tip != -1) return tip;
    }
    return u;
}

static void ao_star(int root) {
    bool expanded[MAX_NODES] = {false};
    while (!graph[root].solved) {
        int tip = find_unsolved_tip(root);
        if (tip == -1 || expanded[tip]) break;
        expanded[tip] = true;
        printf("Expanding node %s (current h=%d)\n", graph[tip].name, graph[tip].heuristic);
        for (int pass = 0; pass < num_nodes; pass++) {
            for (int u = num_nodes - 1; u >= 0; u--) {
                if (expanded[u]) update_node(u);
            }
        }
    }
}

static void print_solution(int u, int depth) {
    for (int i = 0; i < depth; i++) printf("  ");
    printf("- %s (cost=%d%s)\n", graph[u].name, graph[u].heuristic,
           graph[u].terminal ? ", TERMINAL" : "");
    if (graph[u].best_alt != -1) {
        HyperEdge *best = &graph[u].alts[graph[u].best_alt];
        for (int i = 0; i < best->count; i++) {
            print_solution(best->nodes[i], depth + 1);
        }
    }
}

int main(void) {
    int A = add_node("A", 4, false);
    int B = add_node("B", 2, false);
    int C = add_node("C", 1, false);
    int D = add_node("D", 2, false);
    int E = add_node("E", 0, true);
    int F = add_node("F", 0, true);
    int G = add_node("G", 0, true);

    add_or_edge(A, B, 2);
    add_and_edge(A, C, D, 2);
    add_or_edge(B, E, 6);
    add_or_edge(C, F, 1);
    add_or_edge(D, G, 2);

    printf("=== AO* Search (AND-OR Graph) ===\n");
    ao_star(A);
    printf("\nOptimal Solved Graph (total cost = %d):\n", graph[A].heuristic);
    print_solution(A, 0);
    return 0;
}
