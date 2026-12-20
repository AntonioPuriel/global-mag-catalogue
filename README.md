# global-mag-catalogue

Interactive tree of the pilot of a global catalogue of metagenome-assembled genomes
(MAGs) from oiled environments: **https://antoniopuriel.github.io/global-mag-catalogue/**

The pilot joins two public studies of crude oil in beach sediment from Singapore,
reprocessed with [mag-pipeline](https://github.com/AntonioPuriel/mag-pipeline):
PRJNA1263040 (Marine Honour spill) and PRJNA1340876 (oiled-sand microcosms). It has
862 species (95 % ANI): 854 bacteria, in the tree, and 8 archaea. These are preliminary
results; the page explains how to read them.

## Rebuild the page

```bash
Rscript scripts/export_tree.R     # data/bac120.tree + data/anillos_bac120.tsv -> data/tree.json
python scripts/build_page.py      # -> docs/index.html (one file, no external libraries)
```

R needs ape, readr and jsonlite; Python, only the standard library.

| File | |
|---|---|
| `data/bac120.tree`, `data/ar53.tree` | de novo trees (GTDB-Tk identify + align, FastTree WAG+G) |
| `data/anillos_bac120.tsv` | attributes of the bacterial species: quality, taxonomy (GTDB r232), hydrocarbon genes, study |
| `data/arqueas.tsv` | the archaeal species |
| `scripts/template.html`, `scripts/app.js` | page and its code |

Antonio Puriel Hernández · [antoniopuriel.github.io](https://antoniopuriel.github.io)
