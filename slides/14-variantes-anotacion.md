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

<div class="template-badge">Detección e interpretación</div>

# Variantes y anotación

<p class="lead">Del alineamiento al VCF y la interpretación de variantes.</p>

---
layout: theory
---

## Qué conserva cada archivo

```mermaid
flowchart LR
  A["Lecturas alineadas · BAM"] --> B["Consenso · FASTA"]
  A --> C["Variantes · VCF"]
  C --> D["Consecuencias"]
  E["Genes · GFF3"] --> D
```

- **Bowtie2** sitúa las lecturas sobre la referencia.
- **iVar** resume el alineamiento en un consenso. Una G puede representar tanto 20/20 como 19/20 lecturas.
- Comparar el consenso con la referencia revela diferencias. El FASTA por sí solo no permite recuperar esos recuentos.

---
layout: theory
---

## 1 · Retomar el alineamiento de la semana 13

Carpeta indicada para el BAM de SARS-CoV-2 del curso

```text
/home/fascue/Documentos/Curso_bioinformatica/ngs/resultados/ensamblaje_referencia
```

```mermaid
flowchart LR
  A["BAM de Bowtie2"] --> C["Llamado de variantes"]
  B["Referencia FASTA del alineamiento"] --> C
  C --> D["VCF"]
  A --> E["Consenso de iVar"]
  style D fill:#164e63,color:#fff
  style E fill:#065f46,color:#fff
```

El llamador evalúa la evidencia de las lecturas frente a la referencia. El consenso es una salida paralela.

---
layout: lab
---

## 2 · Inspeccionar un VCF con BCFtools

Práctica independiente con el archivo de prueba de VCFtools.

```bash
conda create -n clase14 -c conda-forge -c bioconda bcftools vcftools -y
conda activate clase14
mkdir -p clase14 && cd clase14
base=https://raw.githubusercontent.com/vcftools/vcftools/master/examples
curl -fL "$base/valid-4.1.vcf" -o ejemplo.vcf

bcftools view -v snps -Ov -o snps.vcf ejemplo.vcf
bcftools query -f '%CHROM\t%POS\t%REF\t%ALT\t%QUAL\t%FILTER\n' snps.vcf
```

**QUAL** indica la confianza en la variante. **FILTER** registra el resultado de los filtros aplicados previamente.

---
layout: lab
---

## 3 · Filtrar con VCFtools y exportar

```bash
vcftools --vcf snps.vcf --minQ 30 --recode \
  --recode-INFO-all --out seleccion

bcftools query -f '%CHROM\t%POS\t%REF\t%ALT\t%QUAL\n' \
  seleccion.recode.vcf | tee variantes.tsv
```

El sitio 19:14370 figura como **PASS** con QUAL 29. ¿Qué ocurre al aplicar el nuevo corte?

Repite con `--minQ 20` y `--out flexible`. Compara las posiciones retenidas.

---
layout: theory
---

## 4 · Del sitio al codón

```mermaid
flowchart LR
  A["CDS · hebra +<br/>100–180 · fase 0"] --> B["Primer codón<br/>100 · 101 · 102"]
  B --> C["Referencia<br/>G A A"]
  B --> D["Muestra<br/>G G A"]
  C --> E["Glutamato · E"]
  D --> F["Glicina · G"]
  style C fill:#164e63,color:#fff
  style D fill:#92400e,color:#fff
```

En esta CDS ficticia, **101 A→G** cambia la segunda base del codón. El cambio de aminoácido se deduce de la secuencia. Su efecto funcional requiere evidencia adicional.

---
layout: theory
---

## Nextclade Web · Leer un informe

[Nextclade en el navegador](https://clades.nextstrain.org/) · Ejemplo de interpretación de un consenso de SARS-CoV-2.

```mermaid
flowchart TB
  A["Informe de Nextclade"] --> B["QC<br/>Alertas de calidad"]
  A --> C["Clado<br/>Clasificación genética"]
  A --> D["Cambios<br/>Nucleótidos y aminoácidos"]
  style A fill:#164e63,color:#fff
```

Una **N** representa una base indeterminada. El informe del consenso no indica cuántas lecturas respaldan cada diferencia.

---
layout: lab
---

## Prokka · Anotar contigs bacterianos

Ejemplo independiente con el [FASTA de prueba de Prokka](https://github.com/tseemann/prokka/tree/master/test).

```bash
conda create -n anotacion -c conda-forge -c bioconda prokka -y
conda activate anotacion
base=https://raw.githubusercontent.com/tseemann/prokka/master/test
curl -fL "$base/genome.fna" -o contigs.fna
prokka --outdir anotacion --prefix demo --cpus 2 contigs.fna
cat anotacion/demo.txt
```

```mermaid
flowchart LR
  A["Prokka"] --> B["GFF · coordenadas"]
  A --> C["FAA · proteínas"]
  A --> D["FFN · secuencias de genes"]
```

---

## Inspeccionar la anotación

```bash
cd anotacion
awk -F '\t' '$3=="CDS" {print $1,$4,$5,$7; if (++n==3) exit}' demo.gff
grep -c '^>' demo.faa
grep '^>' demo.faa | head -3
```

| Objetivo | Herramientas | Qué revisar |
|---|---|---|
| Anotar genomas bacterianos | [Prokka](https://github.com/tseemann/prokka), [Bakta](https://github.com/oschwengers/bakta), [PGAP](https://www.ncbi.nlm.nih.gov/genome/annotation_prok/) | CDS y productos predichos |
| Predecir consecuencias de variantes | SnpEff, Ensembl VEP | Gen, transcrito y cambio proteico |
| Evaluar completitud en genomas grandes | [BUSCO](https://busco.ezlab.org/) | Ortólogos completos, fragmentados y ausentes |

**Entrega** · Tabla de variantes filtradas y tres productos de Prokka. Identifica qué referencia corresponde a cada ejercicio.
