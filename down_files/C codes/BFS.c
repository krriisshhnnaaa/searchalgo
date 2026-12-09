/*
 * Breadth-First Search (BFS) on the 12-Node City Map Graph in C
 */
#include <stdbool.h>
#include <stdio.h>

#define N 12

static const char *NAMES[N] = {
    "N1","N2","N3","N4","N5","N6","N7","N8","N9","N10","N11","N12"
};
static int adj[N][N];

static void init_graph(void) {
    int edges[][3] = {
        {0,1,4}, {1,2,6}, {2,3,5},
        {0,4,3}, {1,5,5}, {2,6,4}, {3,7,6},
        {4,5,2}, {5,6,7}, {6,7,3},
        {4,8,6}, {5,9,4}, {6,10,5}, {7,11,4},
        {8,9,3}, {9,10,4}, {10,11,2},
        {1,4,6}, {5,10,8}, {2,7,9}
    };
    int m = (int)(sizeof(edges) / sizeof(edges[0]));
    for (int i = 0; i < m; i++) {
        adj[edges[i][0]][edges[i][1]] = edges[i][2];
        adj[edges[i][1]][edges[i][0]] = edges[i][2];
    }
}

int main(void) {
    init_graph();
    int start = 0, goal = 11;
    int queue[N], head = 0, tail = 0;
    int parent[N];
    bool visited[N] = {false};

    for (int i = 0; i < N; i++) parent[i] = -1;
    visited[start] = true;
    queue[tail++] = start;

    printf("=== BFS (%s -> %s) ===\n", NAMES[start], NAMES[goal]);

    while (head < tail) {
        int u = queue[head++];
        printf("Visiting %s\n", NAMES[u]);
        if (u == goal) break;

        for (int v = 0; v < N; v++) {
            if (adj[u][v] > 0 && !visited[v]) {
                visited[v] = true;
                parent[v] = u;
                queue[tail++] = v;
            }
        }
    }

    int path[N], len = 0, road_cost = 0;
    for (int cur = goal; cur != -1; cur = parent[cur]) path[len++] = cur;
    printf("Fewest-Hop Path: ");
    for (int i = len - 1; i >= 0; i--) {
        printf("%s%s", NAMES[path[i]], i ? " -> " : "\n");
        if (i > 0) road_cost += adj[path[i]][path[i - 1]];
    }
    printf("Hops: %d | Road Cost: %d\n", len - 1, road_cost);
    return 0;
}
