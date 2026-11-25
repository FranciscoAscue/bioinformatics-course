---
theme: academic
layout: course-cover
title: Ensamblaje genómico
author: Francisco Ascue
week: Semana 13
unit: Unidad 2 · Genómica
colorSchema: auto
transition: slide-left
mdc: true
drawings:
  persist: false
background: /images/sanger/dna-helix-cover.jpg
imageCredit: Unsplash · National Cancer Institute
imageSource: https://unsplash.com/photos/purple-and-pink-dna-illustration-M4jkB3JHmPA
---

<div class="template-badge">Reconstrucción y evaluación</div>

# Ensamblaje genómico

<p class="lead">Reconstruir contigs a partir de lecturas Illumina y evaluar el resultado con QUAST.</p>

---
layout: theory
---

## Dos estrategias según la pregunta

| Enfoque | Entrada y operación | Resultado |
|---|---|---|
| De novo | Reconstruye secuencias a partir de las lecturas | Contigs y, cuando procede, scaffolds |
| Guiado por referencia | Mapea lecturas a un genoma conocido para reconstruir un consenso | Secuencia en el marco de la referencia |

El mapeo es útil para estudiar diferencias respecto de una referencia cercana. La reconstrucción de novo permite recuperar regiones que esa referencia puede omitir.

---

## De lecturas a contigs

```mermaid
flowchart LR
  A["FASTQ pareados"] --> B["k-mers"]
  B --> C["Grafo de De Bruijn"]
  C --> D["Caminos compatibles"]
  D --> E["Contigs"]
  E --> F["Scaffolds si hay soporte"]
```

Un **contig** es una secuencia ensamblada continua. Un **scaffold** ordena y orienta contigs y puede representar regiones desconocidas con N.

---

## Un grafo pequeño con k = 3

```text
Lecturas:  ATGC  TGCA
k-mers:    ATG   TGC   GCA
```

```mermaid
flowchart LR
  AT -->|ATG| TG
  TG -->|TGC| GC
  GC -->|GCA| CA
```

En esta representación, cada k-mer conecta su prefijo y su sufijo de longitud k−1. El camino reconstruye **ATGCA**.

- Un error de lectura puede introducir ramas espurias.
- Una repetición puede admitir varios caminos.
- Los pares aportan evidencia para enlazar regiones cuando sus extremos se ubican de forma informativa.

---

## Profundidad, cobertura y elección de k

| Medida | Interpretación |
|---|---|
| Profundidad media | Bases leídas divididas entre el tamaño esperado del genoma |
| Amplitud de cobertura | Proporción de la referencia cubierta a una profundidad determinada |
| k pequeño | Facilita conexiones pero puede colapsar repeticiones |
| k grande | Distingue más contextos pero necesita lecturas suficientemente largas y cobertura |

Ejemplo. 150 millones de bases útiles para un genoma de 5 Mb equivalen a ~30× en promedio. La distribución puede ser desigual.

---
layout: lab
---

## 1 · Ensamblar las lecturas limpias

Continúa con el mismo aislado y los FASTQ pareados de la clase 12. Usa SPAdes para lecturas cortas.

```bash
spades.py -1 clean/aislado_R1.fastq.gz \
  -2 clean/aislado_R2.fastq.gz \
  -t 4 -m 8 -o spades_clean
```

- Ajusta los hilos y el límite de memoria a los recursos disponibles.
- Consulta `spades_clean/spades.log` para revisar la ejecución.
- Evalúa `contigs.fasta` y distingue ese archivo de `scaffolds.fasta`.

---

## 2 · Evaluar contigüidad con QUAST

```bash
quast.py spades_clean/contigs.fasta \
  --min-contig 500 -o quast_clean
```

| Métrica | Qué describe |
|---|---|
| Número de contigs | Fragmentación bajo el umbral elegido |
| Longitud total | Bases ensambladas de los contigs incluidos |
| N50 | Longitud del contig que alcanza el 50 % de la suma acumulada |

Para contigs de **6, 4 y 2 kb**, el total es 12 kb y el N50 es **6 kb**. Un N50 alto puede coexistir con uniones incorrectas.

---
layout: visual-right
image: /images/assembly/icarus-contig-sizes.png
fit: contain
credit: Icarus · Mikheenko et al. (2016), ejemplo con Bombus impatiens
sourceUrl: https://quast.sourceforge.net/icarus.html
---

## Inspeccionar la distribución de tamaños

Icarus ordena los contigs por tamaño y señala métricas de contigüidad.

- Distingue si la mayor parte del ensamblaje se concentra en pocos contigs.
- Revisa los tramos cortos junto con la longitud total.
- En QUAST, una referencia comparable permite revisar también fracción genómica y posibles ensamblajes incorrectos.

---

## 3 · Comparar el efecto del filtrado

Ensambla el par original con SPAdes usando los mismos recursos y guarda el resultado en **spades_raw**. Compara los contigs de ambas corridas con el mismo umbral.

```bash
quast.py spades_raw/contigs.fasta spades_clean/contigs.fasta \
  -l crudo,filtrado --min-contig 500 -o quast_comparacion
```

Abre `quast_comparacion/report.html`. Si tienes una referencia cercana y documentada, puedes repetir con `-r referencia.fasta` en otro directorio de salida.

---
layout: lab
---

## Entrega · Informe de ensamblaje

1. Identifica el par de lecturas y documenta el filtrado aplicado.
2. Entrega el FASTA de contigs, los comandos y la tabla de QUAST.
3. Compara longitud total, número de contigs y N50.
4. Justifica qué ensamblaje usarías y qué revisarías antes de anotar genes.

---

## Documentación

- [SPAdes · documentación y ejemplos](https://github.com/ablab/spades)
- [QUAST · manual](https://github.com/ablab/quast/blob/master/manual.html)
- [Icarus · visualización de contigs](https://quast.sourceforge.net/icarus.html)

