---
theme: academic
layout: course-cover
title: Variantes y anotación
author: Francisco Ascue
week: Semana 14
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

# Variantes y anotación

<p class="lead">De las lecturas Illumina a un VCF filtrado y una interpretación genómica.</p>

---
layout: theory
---

## Del FASTQ al efecto anotado

```mermaid
flowchart LR
  A["FASTQ de la semana 12"] --> B["Alinear a referencia"]
  B --> C["BAM ordenado"]
  C --> D["Llamar variantes"]
  D --> E["Normalizar y filtrar"]
  E --> F["Cruzar con anotación"]
```

Usaremos las lecturas del mismo aislado bacteriano no patógeno del ejercicio. El ensamblaje de la semana 13 reconstruye contigs. Aquí reportaremos diferencias respecto de una referencia cercana y documentada.

---

## Cómo leer un VCF

| Campo | Ejemplo | Lectura |
|---|---|---|
| CHROM, POS | chr, 1024 | Contig y posición basada en 1 |
| REF, ALT | A, G | Alelo de referencia y alternativo |
| QUAL | 60 | Calidad de la llamada del sitio |
| FILTER | PASS | Superó los filtros aplicados |
| FORMAT / DP | DP / 28 | Profundidad de la muestra |

Un **SNV** cambia una base. Una **indel** modifica la longitud local. Una posición ausente del VCF de variantes puede ser igual a la referencia o carecer de evidencia suficiente.

---
layout: lab
---

## 1 · Alinear las lecturas

Prepara `referencia.fasta` y su anotación `referencia.gff3` de la misma versión. Usa Bash y BWA, Samtools y BCFtools instalados.

```bash
set -euo pipefail
bwa index referencia.fasta
samtools faidx referencia.fasta

bwa mem -t 4 referencia.fasta \
  clean/aislado_R1.fastq.gz clean/aislado_R2.fastq.gz |
  samtools sort -o aislado.bam

samtools index aislado.bam
samtools flagstat aislado.bam
```

Revisa cuántas lecturas se alinearon. Una referencia distante puede sesgar qué regiones y alelos quedan representados.

---

## 2 · Llamar y filtrar variantes

```bash
bcftools mpileup -Ou -a FORMAT/DP -f referencia.fasta aislado.bam |
  bcftools call --ploidy 1 -mv -Ou |
  bcftools norm -f referencia.fasta -m -any -Oz -o variantes.vcf.gz

bcftools filter -s BajaEvidencia -e 'QUAL<30 || FMT/DP<10' \
  -Oz -o variantes_marcadas.vcf.gz variantes.vcf.gz
```

- **Haploide:** supuesto del aislado de práctica.
- **Normalizar:** representar indels de forma comparable y separar alelos alternativos.
- **QUAL ≥ 30 y DP ≥ 10:** umbrales didácticos para esta muestra. Los sitios de baja evidencia quedan marcados para revisión.

---

## 3 · Exportar llamadas a TSV

```bash
printf 'contig\tpos\tref\talt\tqual\tdp\n' > variantes.tsv
bcftools view -f PASS -Ou variantes_marcadas.vcf.gz |
  bcftools query -f '%CHROM\t%POS\t%REF\t%ALT\t%QUAL[\t%DP]\n' \
  >> variantes.tsv
```

El ejemplo usa una muestra. La tabla facilita revisar las variantes con un compañero y seleccionar posiciones para inspección visual en el BAM.

---

## 4 · Anotar el contexto de una variante

La **anotación de un genoma** delimita elementos como genes y CDS. La **anotación de variantes** sitúa un cambio dentro de esos elementos y puede predecir una consecuencia.

1. Abre el BAM, la referencia y su GFF3 en un visor genómico.
2. Ubica una posición del TSV y comprueba si cae en CDS, otra región anotada o una región intergénica.
3. Si está en una CDS, considera hebra, marco y código genético antes de proponer un efecto.

| Ejemplo ilustrativo | Interpretación |
|---|---|
| GAA → GAG | Glu → Glu, sustitución sinónima |
| GAA → GAC | Glu → Asp, sustitución no sinónima |

La sustitución de aminoácido es una predicción de secuencia. Su efecto funcional requiere evidencia adicional.

---
layout: lab
---

## Entrega · VCF filtrado y revisión

- VCF marcado y TSV de variantes que pasan los filtros.
- Revisión de dos posiciones con soporte, contexto y accesión de referencia.
- Una limitación relacionada con cobertura, referencia o anotación.

**Lectura:** [Guía de llamadas con BCFtools](https://samtools.github.io/bcftools/howtos/variant-calling.html) · [Manual de BCFtools](https://samtools.github.io/bcftools/bcftools-man.html)

