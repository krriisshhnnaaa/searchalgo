/*
 * Bidirectional Search on the 12-Node City Map Graph in C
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
    int fq[N], bq[N], fh = 0, ft = 0, bh = 0, bt = 0;
    int fpar[N], bpar[N];
    bool fvis[N] = {false}, bvis[N] = {false};

    for (int i = 0; i < N; i++) { fpar[i] = -1; bpar[i] = -1; }
    fvis[start] = true; fq[ft++] = start;
    bvis[goal] = true;  bq[bt++] = goal;

    int meet = -1;
    printf("=== Bidirectional Search (%s <-> %s) ===\n", NAMES[start], NAMES[goal]);

    while (fh < ft && bh < bt && meet == -1) {
        int u = fq[fh++];
        printf("Forward visiting %s\n", NAMES[u]);
        for (int v = 0; v < N; v++) {
            if (adj[u][v] > 0 && !fvis[v]) {
                fvis[v] = true;
                fpar[v] = u;
                fq[ft++] = v;
                if (bvis[v]) { meet = v; break; }
            }
        }
        if (meet != -1) break;

        int w = bq[bh++];
        printf("Backward visiting %s\n", NAMES[w]);
        for (int v = 0; v < N; v++) {
            if (adj[w][v] > 0 && !bvis[v]) {
                bvis[v] = true;
                bpar[v] = w;
                bq[bt++] = v;
                if (fvis[v]) { meet = v; break; }
            }
        }
    }

    if (meet != -1) {
        int left[N], l_len = 0, path[N], len = 0;
        for (int c = meet; c != -1; c = fpar[c]) left[l_len++] = c;
        for (int i = l_len - 1; i >= 0; i--) path[len++] = left[i];
        for (int c = bpar[meet]; c != -1; c = bpar[c]) path[len++] = c;

        int cost = 0;
        printf("Frontiers met at %s! Path: ", NAMES[meet]);
        for (int i = 0; i < len; i++) {
            printf("%s%s", NAMES[path[i]], (i + 1 < len) ? " -> " : "\n");
            if (i + 1 < len) cost += adj[path[i]][path[i + 1]];
        }
        printf("Road Cost: %d\n", cost);
    }
    return 0;
}
