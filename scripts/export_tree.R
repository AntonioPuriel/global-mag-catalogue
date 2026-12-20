# Rooted, ladderized bac120 tree and species attributes -> data/tree.json (read by build_page.py).
# Usage: Rscript scripts/export_tree.R   (from the repository root; needs ape, readr, jsonlite)
suppressPackageStartupMessages({ library(ape); library(readr); library(jsonlite) })

# Approximate midpoint root: the node closest to the middle of the longest tip-to-tip path
root_midpoint <- function(tr) {
  d <- cophenetic(tr)
  ij <- which(d == max(d), arr.ind = TRUE)[1, ]
  path <- nodepath(tr, ij[1], ij[2])
  acc <- cumsum(c(0, sapply(seq_len(length(path) - 1), function(k) {
    e <- which((tr$edge[, 1] == path[k] & tr$edge[, 2] == path[k + 1]) |
               (tr$edge[, 2] == path[k] & tr$edge[, 1] == path[k + 1]))
    tr$edge.length[e]
  })))
  i <- which.min(abs(acc - max(d) / 2))
  node <- path[i]
  if (node <= Ntip(tr)) node <- path[i + 1]
  root(tr, node = node, resolve.root = TRUE, edgelabel = TRUE)
}
tr <- ladderize(root_midpoint(read.tree("data/bac120.tree")))
# ladderize() reorders the edges, not the tip numbers: the drawing order is the edge order
n <- Ntip(tr)
order_tips <- tr$edge[tr$edge[, 2] <= n, 2]
y <- numeric(n + Nnode(tr)); y[order_tips] <- seq_len(n)
po <- postorder(tr)
for (node in unique(tr$edge[po, 1])) { k <- tr$edge[tr$edge[, 1] == node, 2]; y[node] <- mean(range(y[k])) }
x <- node.depth.edgelength(tr); x <- x / max(x)
parent <- integer(length(x)); parent[tr$edge[, 2]] <- tr$edge[, 1]

a <- as.data.frame(read_tsv("data/anillos_bac120.tsv", show_col_types = FALSE))
a <- a[match(tr$tip.label, a$genome), ]
stopifnot(!anyNA(a$genome), nrow(a) == n)
study <- c("Marine Honour" = "MH", "PRJNA1340876" = "BB", "Los dos" = "both")[a$estudios]
nov <- match(a$novedad, c("Especie conocida", "Especie nueva", "G\u00e9nero nuevo")) - 1
act <- match(a$degradador, c("No", "Alcanos", "Arom\u00e1ticos", "Alcanos y arom\u00e1ticos")) - 1
stopifnot(!anyNA(study), !anyNA(nov), !anyNA(act), a$mimag %in% c("high", "medium"))
tips <- data.frame(g = a$genome, s = unname(study), n = nov, q = as.integer(a$mimag == "high"),
                   c = a$completeness, k = a$contamination, alk = +a$A_Alkanes, aro = +a$C_Aromatics,
                   pla = +a$E_Plastics, cant = +a$`CANT-HYD`, act = act, t = a$classification)
write_json(list(parent = parent, x = round(x, 4), y = round(y, 2), tips = tips),
           "data/tree.json", auto_unbox = TRUE, digits = NA)
cat(n, "species,", file.size("data/tree.json"), "bytes\n")
