---
theme: academic
layout: course-cover
title: NGS y control de calidad
author: Francisco Ascue
week: Semana 12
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

<div class="template-badge">Secuenciación Illumina</div>

# NGS y control de calidad

<p class="lead">Cómo se generan las lecturas Illumina, cómo leer su calidad y cómo preparar pares limpios para ensamblaje.</p>

---
layout: theory
---

## De Sanger a la secuenciación masiva

<div class="grid grid-cols-2 gap-5 mt-3">

<div class="panel" v-click>
<strong>🧬 Sanger (clases 09–11)</strong>
<ul class="mt-2 text-sm">
  <li><b>Un amplicón</b> por reacción</li>
  <li>Lecturas de ~800 nt</li>
  <li>Cromatograma AB1 por muestra</li>
  <li>Ideal para verificar regiones puntuales</li>
</ul>
</div>

<div class="panel amber" v-click>
<strong>🚀 NGS · Illumina</strong>
<ul class="mt-2 text-sm">
  <li><b>Millones de fragmentos</b> en paralelo</li>
  <li>Lecturas cortas de 50–300 nt</li>
  <li>Archivos FASTQ con calidad por base</li>
  <li>Genomas, transcriptomas y metagenomas</li>
</ul>
</div>

</div>

<div class="grid grid-cols-3 gap-3 mt-4">
<div class="count" v-click><strong>10⁶–10⁹</strong><small>lecturas por corrida</small></div>
<div class="count" v-click><strong>2 × 150</strong><small>configuración paired-end frecuente</small></div>
<div class="count" v-click><strong>~0,1 %</strong><small>error típico por base, sobre todo sustituciones</small></div>
</div>

---
layout: theory
---

## Plataformas de secuenciación actuales

<div class="grid grid-cols-2 gap-4 mt-3">

<div class="panel" v-click>
<strong style="color:var(--bio-cyan)">Illumina · síntesis con terminadores</strong>
<small class="mt-1">Lecturas cortas (50–300 nt), muy exactas. Errores: sustituciones.</small>
</div>

<div class="panel amber" v-click>
<strong>Ion Torrent · semiconductores</strong>
<small class="mt-1">Detecta el cambio de pH al incorporar bases. Errores en homopolímeros.</small>
</div>

<div class="panel violet" v-click>
<strong>PacBio HiFi · molécula única</strong>
<small class="mt-1">Lecturas largas (~15–20 kb) con alta exactitud por lectura circular consenso.</small>
</div>

<div class="panel green" v-click>
<strong>Oxford Nanopore · nanoporos</strong>
<small class="mt-1">Lecturas de decenas de kb o más. Cambio de corriente al pasar la molécula.</small>
</div>

</div>

<div class="warn mt-4" v-click>
Esta clase se centra en <b>Illumina paired-end</b>: es el tipo de dato que limpiaremos hoy y ensamblaremos en la clase 13.
</div>

---
layout: theory
---

## Illumina en cuatro etapas

```mermaid
flowchart LR
  A["📚 Biblioteca"] --> B["🧫 Flow cell"]
  B --> C["🌉 Clústeres"]
  C --> D["🔬 Ciclos SBS"]
  D --> E["📄 FASTQ"]

  style A fill:#0d1b2d,stroke:#f7c75c,color:#eef6ff
  style B fill:#0d1b2d,stroke:#a78bfa,color:#eef6ff
  style C fill:#0d1b2d,stroke:#70d6a8,color:#eef6ff
  style D fill:#0d1b2d,stroke:#38d9d1,color:#eef6ff
  style E fill:#0d1b2d,stroke:#6ea8ff,color:#eef6ff
```

<div class="grid grid-cols-4 gap-3 mt-5">
<div class="step" v-click><b>1 · Biblioteca</b><small>Fragmentar el ADN y ligar adaptadores con índices</small></div>
<div class="step" v-click><b>2 · Clústeres</b><small>Amplificar cada fragmento en la flow cell</small></div>
<div class="step" v-click><b>3 · SBS</b><small>Leer una base por ciclo mediante fluorescencia</small></div>
<div class="step" v-click><b>4 · Análisis</b><small>Asignar bases y calidad, separar muestras y escribir FASTQ</small></div>
</div>

---
layout: theory
---

## Paso 1 · Preparar la biblioteca

<v-clicks>

- **Fragmentar** el ADN (enzimática o mecánicamente) a un tamaño objetivo, p. ej. ~350 pb.
- **Reparar extremos** y añadir una **A** en 3′ para la ligación.
- **Ligar adaptadores** en ambos extremos y amplificar la biblioteca.

</v-clicks>

<div class="mt-5" v-click>

<div class="construct">
  <span class="p5">P5</span>
  <span class="idx">i5</span>
  <span class="sp">Primer R1</span>
  <span class="ins">INSERTO · ADN de la muestra</span>
  <span class="sp">Primer R2</span>
  <span class="idx">i7</span>
  <span class="p7">P7</span>
</div>

<div class="legend">
  <span><i style="background:#f7c75c"></i>P5 / <i style="background:#ff8f9c"></i>P7 · se unen a la flow cell</span>
  <span><i style="background:#a78bfa"></i>Índices · identifican la muestra</span>
  <span><i style="background:#6ea8ff"></i>Sitios de primer de lectura</span>
  <span><i style="background:#70d6a8"></i>Inserto · lo que queremos leer</span>
</div>

</div>

<div class="warn mt-4" v-click>
Si el inserto es más corto que la lectura, el secuenciador <b>lee hasta el adaptador</b>. Por eso aparecen adaptadores al final de las lecturas.
</div>

---
layout: visual-right
image: /images/ngs/miseq-flowcell.jpg
fit: contain
credit: Wikimedia Commons · Illumina MiSeq flow cell · CC BY-SA
sourceUrl: https://commons.wikimedia.org/wiki/File:Illumina_MiSeq_flow_cell_top.jpg
---

## Paso 2 · La flow cell

Lámina de vidrio con **carriles** (*lanes*) cuya superficie está cubierta de oligonucleótidos complementarios a P5 y P7.

<v-clicks>

- La biblioteca se desnaturaliza y fluye sobre la superficie.
- Cada fragmento se **hibrida** a un oligo en una posición aleatoria (o en un nanopozo en flow cells *patterned*).
- La superficie se divide en **tiles**, que el equipo fotografía por separado.

</v-clicks>

<div class="panel amber mt-3" v-click>
<strong>Carril → tile → clúster</strong>
<small>Esta jerarquía aparece en el encabezado de cada lectura FASTQ.</small>
</div>

---
layout: theory
---

## Paso 3 · Amplificación en puente y clústeres

<div class="grid grid-cols-5 gap-5 mt-1">

<div class="col-span-3">
<img src="/images/ngs/cluster-generation.png" class="img-card w-full" style="max-height:330px; object-fit:contain" alt="Amplificación en puente en la flow cell" />
<p class="muted text-xs mt-1 text-center">Wikimedia Commons · <i>Cluster Generation</i> · CC BY-SA</p>
</div>

<div class="col-span-2">

<v-clicks>

1. El fragmento unido se **dobla** y su extremo libre se hibrida a un oligo vecino.
2. La polimerasa copia la hebra y forma un **puente** de doble cadena.
3. Al desnaturalizar quedan dos hebras fijas: forward y reverse.
4. Tras muchos ciclos se forma un **clúster**: cientos a miles de copias del mismo fragmento.

</v-clicks>

<div class="warn mt-3" v-click>
<small>La señal de <b>una sola molécula</b> es demasiado débil. El clúster la amplifica para que la cámara la detecte.</small>
</div>

</div>

</div>

---
layout: visual-right
image: /images/ngs/flowcell-4colour.png
fit: contain
credit: Wikimedia Commons · Sequencing flow cell (4 colour) · CC BY-SA
sourceUrl: https://commons.wikimedia.org/wiki/File:Sequencing_flow_cell_(4_colour).svg
---

## Paso 4 · Secuenciación por síntesis (SBS)

Cada ciclo agrega **una sola base** por clúster.

<v-clicks>

1. **Incorporar:** nucleótidos con *terminador reversible* y fluoróforo distinto para A, C, G y T.
2. **Lavar:** retirar los nucleótidos no incorporados.
3. **Fotografiar:** cada clúster emite el color de la base añadida.
4. **Desbloquear:** cortar fluoróforo y terminador; vuelve a quedar un 3′-OH libre.
5. **Repetir** tantas veces como bases tenga la lectura (p. ej. 150 ciclos).

</v-clicks>

<p class="muted text-xs mt-2" v-click>Recuerda los ddNTP de Sanger: aquí el bloqueo del 3′ es <b>reversible</b>, por eso la síntesis continúa en el ciclo siguiente.</p>

---
layout: theory
---

## Leer las bases ciclo a ciclo

<div class="sbs mt-4">
  <div class="sbs-col"><small>&nbsp;</small><b>Clúster 1</b><b>Clúster 2</b><b>Clúster 3</b></div>
  <div class="sbs-col" v-click><small>Ciclo 1</small><i class="base-A">A</i><i class="base-G">G</i><i class="base-C">C</i></div>
  <div class="sbs-col" v-click><small>Ciclo 2</small><i class="base-C">C</i><i class="base-G">G</i><i class="base-T">T</i></div>
  <div class="sbs-col" v-click><small>Ciclo 3</small><i class="base-G">G</i><i class="base-A">A</i><i class="base-T">T</i></div>
  <div class="sbs-col" v-click><small>Ciclo 4</small><i class="base-T">T</i><i class="base-C">C</i><i class="base-A">A</i></div>
  <div class="sbs-col" v-click><small>Ciclo 5</small><i class="base-A">A</i><i class="base-T">T</i><i class="base-G">G</i></div>
  <div class="sbs-col" v-click><small>Lectura</small><b style="color:var(--bio-cyan)">ACGTA</b><b style="color:var(--bio-cyan)">GGACT</b><b style="color:var(--bio-cyan)">CTTAG</b></div>
</div>

<div class="grid grid-cols-2 gap-4 mt-5">

<div class="panel" v-click>
<strong>Química de 4 colores</strong>
<small class="mt-1">MiSeq, HiSeq: un fluoróforo por base.</small>
</div>

<div class="panel violet" v-click>
<strong>Química de 2 colores</strong>
<small class="mt-1">NextSeq, NovaSeq: rojo, verde, ambos o ninguno. La <b>G</b> no emite señal; por eso abundan las colas poli-G cuando la señal se pierde.</small>
</div>

</div>

---
layout: theory
---

## ¿Por qué baja la calidad al final de la lectura?

<div class="grid grid-cols-2 gap-5 mt-3">

<div>

<v-clicks>

- En cada ciclo, algunas moléculas del clúster **no incorporan** base (*phasing*) o **se adelantan** (*prephasing*).
- Esas moléculas emiten la señal de otra posición.
- El error se **acumula**: el color del clúster se vuelve menos puro con cada ciclo.
- El software asigna menor **calidad Phred** cuando la señal es ambigua.

</v-clicks>

</div>

<div v-click>

```mermaid
flowchart TD
  A["Ciclo 1: señal pura"] --> B["Ciclo 50: algo de desfase"]
  B --> C["Ciclo 150: señal mezclada"]
  C --> D["Phred más bajo en el extremo 3′"]

  style A fill:#0d1b2d,stroke:#70d6a8,color:#eef6ff
  style B fill:#0d1b2d,stroke:#f7c75c,color:#eef6ff
  style C fill:#0d1b2d,stroke:#ff8f9c,color:#eef6ff
  style D fill:#0d1b2d,stroke:#38d9d1,color:#eef6ff
```

<p class="muted text-xs mt-2">R2 suele mostrar más caída que R1: se lee después, con reactivos y clústeres más desgastados.</p>

</div>

</div>

---
layout: theory
---

## Single-end y paired-end

<div class="pe mt-3">
  <div class="pe-row"><span class="pe-ad"></span><span class="pe-frag">Inserto ~350 pb</span><span class="pe-ad"></span></div>
  <div class="pe-row" v-click><span class="pe-r1">R1 → 150 nt</span></div>
  <div class="pe-row" v-click><span class="pe-r2">150 nt ← R2</span></div>
</div>

<div class="grid grid-cols-3 gap-4 mt-5">

<div class="panel" v-click>
<strong>Single-end</strong>
<small class="mt-1">Solo R1. Más barato; suficiente para conteos (p. ej. algunos RNA-seq).</small>
</div>

<div class="panel amber" v-click>
<strong>Paired-end</strong>
<small class="mt-1">R1 y R2 leen los dos extremos del <b>mismo fragmento</b>. Se guardan en dos FASTQ con el mismo orden.</small>
</div>

<div class="panel green" v-click>
<strong>Para qué sirve el par</strong>
<small class="mt-1">La distancia conocida entre R1 y R2 ayuda a ensamblar y a mapear en regiones repetidas.</small>
</div>

</div>

<div class="warn mt-4" v-click>
Si el inserto mide menos de 300 pb con lecturas 2 × 150, R1 y R2 <b>se solapan</b>; si mide menos de 150 pb, ambas terminan leyendo adaptador.
</div>

---
layout: theory
---

## Multiplexación e índices

<div class="grid grid-cols-2 gap-5 mt-2">

<div>

```mermaid
flowchart TD
  A["Muestra A + índice 1"] --> P["Pool en una corrida"]
  B["Muestra B + índice 2"] --> P
  C["Muestra C + índice 3"] --> P
  P --> D["Demultiplexar por índice"]
  D --> F["FASTQ por muestra"]

  style A fill:#0d1b2d,stroke:#38d9d1,color:#eef6ff
  style B fill:#0d1b2d,stroke:#a78bfa,color:#eef6ff
  style C fill:#0d1b2d,stroke:#f7c75c,color:#eef6ff
  style P fill:#0d1b2d,stroke:#70d6a8,color:#eef6ff
  style D fill:#0d1b2d,stroke:#6ea8ff,color:#eef6ff
  style F fill:#0d1b2d,stroke:#38d9d1,color:#eef6ff
```

</div>

<div>

<v-clicks>

- Cada biblioteca recibe una combinación única de índices **i5 + i7**.
- Se mezclan muchas muestras en la misma flow cell para compartir el costo.
- El software (p. ej. `bcl-convert`) separa las lecturas por índice y produce un par R1/R2 por muestra.

</v-clicks>

<div class="panel amber mt-3" v-click>
<strong>Nombres típicos de archivo</strong>
<small><code>aislado_S1_L001_R1_001.fastq.gz</code><br>muestra · número · carril · lectura</small>
</div>

</div>

</div>

---
layout: visual-right
image: /images/ngs/miseq.jpg
fit: cover
credit: Wikimedia Commons · Illumina MiSeq · CC BY-SA
sourceUrl: https://commons.wikimedia.org/wiki/File:Illumina_MiSeq_sequencer.jpg
---

## Equipos Illumina y profundidad

<div class="grid grid-cols-1 gap-2">
<div class="panel" v-click><strong>MiSeq</strong><small>Hasta 2 × 300 nt · decenas de millones de lecturas · amplicones y genomas bacterianos</small></div>
<div class="panel amber" v-click><strong>NextSeq</strong><small>2 × 150 nt frecuente · cientos de millones de lecturas · exomas y transcriptomas</small></div>
<div class="panel violet" v-click><strong>NovaSeq</strong><small>2 × 150 nt · miles de millones de lecturas · genomas grandes y proyectos poblacionales</small></div>
</div>

<div v-click>

$$
\text{Cobertura} = \frac{N_{\text{lecturas}} \times L}{G}
$$

<p class="muted text-xs">1 millón de pares × 2 × 150 nt ÷ genoma de 5 Mb ≈ <b>60×</b></p>

</div>

---
layout: theory
---

## FASTQ: cuatro líneas por lectura

<div class="fq mt-3">
  <div><span class="h">@A00123:45:HXXXXDSXX:1:1101:12345:1000 1:N:0:ATCACG+GTACTA</span><span class="tag">1 · encabezado</span></div>
  <div><span class="s">GATTTGGGGTTCAAAGCAGTATCGATCAAATAGTAAATCCATTTGTTCAACTCACAGTTT</span><span class="tag">2 · secuencia</span></div>
  <div><span class="p">+</span><span class="tag">3 · separador</span></div>
  <div><span class="q">FFFFF:FFFFFFFF,FFFFFFFFF:FFFFF:FFFFFFF,FFFFF:FFFF:F,FFF,FFF:</span><span class="tag">4 · calidad</span></div>
</div>

<div class="grid grid-cols-4 gap-3 mt-4">
<div class="step" v-click><b>Instrumento</b><small>A00123 · corrida 45</small></div>
<div class="step" v-click><b>Ubicación</b><small>flow cell · carril 1 · tile 1101 · x, y</small></div>
<div class="step" v-click><b>Lectura</b><small>1 = R1 · N = no filtrada</small></div>
<div class="step" v-click><b>Índices</b><small>i7 + i5 de la muestra</small></div>
</div>

<p class="muted text-sm mt-3" v-click>Las líneas 2 y 4 tienen <b>la misma longitud</b>: cada carácter de calidad corresponde a una base. Los FASTQ suelen comprimirse como <code>.fastq.gz</code>.</p>

---
layout: theory
---

## Calidad codificada en ASCII (Phred+33)

<div class="grid grid-cols-2 gap-6 mt-2">

<div>

$$
Q = \text{ASCII}(c) - 33 \qquad P_{\text{error}} = 10^{-Q/10}
$$

<div class="grid grid-cols-1 gap-2 mt-3">
<div class="stat-flow" v-click>
  <div><strong>!</strong><small>Q0</small></div>
  <div><strong>+</strong><small>Q10</small></div>
  <div><strong>5</strong><small>Q20</small></div>
  <div><strong>?</strong><small>Q30</small></div>
  <div><strong>I</strong><small>Q40</small></div>
</div>
</div>

</div>

<div>

<div class="panel green" v-click>
<strong>Ejemplo: carácter <code>I</code></strong>
<small class="mt-1">ASCII 73 − 33 = <b>Q40</b> → error 1 en 10 000</small>
</div>

<div class="panel amber mt-3" v-click>
<strong>Calidades agrupadas</strong>
<small class="mt-1">Los equipos recientes resumen la calidad en pocos niveles (p. ej. <code>#</code>, <code>,</code>, <code>:</code>, <code>F</code>) para reducir el tamaño del archivo.</small>
</div>

<div class="warn mt-3" v-click>
<code>@</code> y <code>+</code> también son caracteres de calidad: no busques registros con <code>grep '^@'</code>; cuenta líneas en bloques de 4.
</div>

</div>

</div>

---
layout: theory
---

## Lo que traen los datos crudos

<div class="grid grid-cols-3 gap-4 mt-3">

<div class="panel" style="border-color:var(--bio-danger)" v-click>
<strong style="color:var(--bio-danger)">Bases de baja calidad</strong>
<small class="mt-1">Sobre todo hacia el extremo 3′ y en R2.</small>
</div>

<div class="panel amber" v-click>
<strong>Adaptadores</strong>
<small class="mt-1">Aparecen cuando el inserto es más corto que la lectura.</small>
</div>

<div class="panel violet" v-click>
<strong>Dímeros de adaptadores</strong>
<small class="mt-1">Adaptadores ligados entre sí, sin inserto: se secuencian y no aportan datos.</small>
</div>

<div class="panel" v-click>
<strong>Duplicados</strong>
<small class="mt-1">Copias de PCR o bibliotecas de baja complejidad.</small>
</div>

<div class="panel green" v-click>
<strong>Bases N y colas poli-G</strong>
<small class="mt-1">Posiciones sin asignar o pérdida de señal en química de 2 colores.</small>
</div>

<div class="panel" v-click>
<strong>Contaminación</strong>
<small class="mt-1">Secuencias de otros organismos o del control PhiX.</small>
</div>

</div>

<div class="warn mt-4" v-click>
Primero <b>diagnosticar</b> con FastQC; después decidir cómo limpiar. Cada corrida necesita sus propios parámetros.
</div>

---
layout: theory
---

## Módulos de FastQC

<div class="grid grid-cols-4 gap-2 mt-3 text-sm">
<div class="step" v-click><b>Basic Statistics</b><small>lecturas, longitud, %GC</small></div>
<div class="step" v-click><b>Per base quality</b><small>calidad por posición</small></div>
<div class="step" v-click><b>Per sequence quality</b><small>calidad media por lectura</small></div>
<div class="step" v-click><b>Per base content</b><small>proporción A/C/G/T por posición</small></div>
<div class="step" v-click><b>Per sequence GC</b><small>distribución de %GC</small></div>
<div class="step" v-click><b>Per base N</b><small>bases no asignadas</small></div>
<div class="step" v-click><b>Length distribution</b><small>longitudes de lectura</small></div>
<div class="step" v-click><b>Duplication</b><small>niveles de duplicación</small></div>
<div class="step" v-click><b>Overrepresented</b><small>secuencias muy frecuentes</small></div>
<div class="step" v-click><b>Adapter content</b><small>adaptadores por posición</small></div>
<div class="step" v-click><b>Per tile quality</b><small>calidad por zona de la flow cell</small></div>
<div class="step" v-click><b>k-mer content</b><small>k-mers sesgados por posición</small></div>
</div>

<p class="muted text-sm mt-3" v-click>Los semáforos ✅ ⚠️ ❌ asumen una biblioteca genómica diversa. Interprétalos según el protocolo: amplicones y RNA-seq generan alertas esperables.</p>

---
layout: visual-right
image: /images/ngs/fastqc-graph.jpg
fit: contain
credit: Wikimedia Commons · FastQC graph · CC BY-SA
sourceUrl: https://commons.wikimedia.org/wiki/File:FastQC_graph.jpg
---

## Leer la calidad por posición

<v-clicks>

- **Eje X:** posición en la lectura (bp).
- **Eje Y:** calidad Phred.
- **Caja amarilla:** 50 % central · **línea roja:** mediana · **línea azul:** media.
- **Fondo:** verde = muy buena (≥ 28), naranja = razonable, rojo = pobre (< 20).

</v-clicks>

<div class="warn mt-3" v-click>
Ubica <b>dónde empieza la caída</b> y cuánto se dispersan los valores. Compara R1 y R2 por separado.
</div>

---
layout: theory
---

## Calidad y composición de las lecturas

<div class="gallery mt-3">

<figure v-click>
<img src="/images/ngs/fastqc-per_sequence_quality.png" class="img-card" alt="FastQC calidad media por lectura" />
<figcaption><b>Per sequence quality</b>Un pico en calidad alta: la mayoría de lecturas son buenas.</figcaption>
</figure>

<figure v-click>
<img src="/images/ngs/fastqc-per_base_sequence_content.png" class="img-card" alt="FastQC contenido de bases por posición" />
<figcaption><b>Per base content</b>Líneas paralelas; el sesgo inicial es común en bibliotecas enzimáticas.</figcaption>
</figure>

<figure v-click>
<img src="/images/ngs/fastqc-per_sequence_gc_content.png" class="img-card" alt="FastQC contenido GC por lectura" />
<figcaption><b>Per sequence GC</b>Curva observada (roja) frente a la teórica (azul); un segundo pico sugiere contaminación.</figcaption>
</figure>

</div>

<p class="muted text-xs mt-3 text-center">Imágenes: FastQC · Babraham Bioinformatics</p>

---
layout: theory
---

## Duplicación, tiles y k-mers

<div class="gallery mt-3">

<figure v-click>
<img src="/images/ngs/fastqc-duplication_levels.png" class="img-card" alt="FastQC niveles de duplicación" />
<figcaption><b>Duplication levels</b>Alta duplicación: PCR excesivo o biblioteca dirigida (amplicones).</figcaption>
</figure>

<figure v-click>
<img src="/images/ngs/fastqc-per_tile_quality.png" class="img-card" alt="FastQC calidad por tile" />
<figcaption><b>Per tile quality</b>Zonas cálidas indican burbujas o problemas físicos en la flow cell.</figcaption>
</figure>

<figure v-click>
<img src="/images/ngs/fastqc-kmer_profiles.png" class="img-card" alt="FastQC perfiles de k-mers" />
<figcaption><b>k-mer content</b>k-mers concentrados en una posición: adaptadores o secuencias repetidas.</figcaption>
</figure>

</div>

<p class="muted text-xs mt-3 text-center">Imágenes: FastQC · Babraham Bioinformatics</p>

---
layout: theory
---

## De la señal a la decisión

<div class="grid grid-cols-2 gap-4 mt-3">

<div class="panel" v-click>
<strong>Calidad cae al final de R2</strong>
<small class="mt-1">→ Recortar el extremo 3′ con una ventana de calidad</small>
</div>

<div class="panel amber" v-click>
<strong>Adaptadores crecen hacia el final</strong>
<small class="mt-1">→ Recortar adaptadores (detección automática para pares)</small>
</div>

<div class="panel violet" v-click>
<strong>Secuencias sobrerrepresentadas</strong>
<small class="mt-1">→ Identificar el origen: adaptador, PhiX, rRNA o secuencia esperada</small>
</div>

<div class="panel green" v-click>
<strong>Duplicación alta</strong>
<small class="mt-1">→ Interpretar según el protocolo antes de eliminar duplicados</small>
</div>

</div>

<div class="warn mt-4" v-click>
Una alerta es un <b>criterio de revisión</b>, no una orden. Su importancia depende del tipo de biblioteca y del análisis posterior.
</div>

---
layout: theory
---

## Pasos comunes de preprocesamiento

<div class="stat-flow mt-4">
  <div v-click><small>Recortar<br><b>adaptadores</b></small></div><i>→</i>
  <div v-click><small>Recortar por<br><b>calidad</b></small></div><i>→</i>
  <div v-click><small>Filtrar por<br><b>longitud</b></small></div><i>→</i>
  <div v-click><small>Conservar<br><b>pares completos</b></small></div><i>→</i>
  <div v-click><small>Volver a<br><b>FastQC</b></small></div>
</div>

<div class="grid grid-cols-2 gap-5 mt-5">

<div class="panel" v-click>
<strong>Otros pasos según el proyecto</strong>
<ul class="text-sm mt-2">
  <li>Demultiplexar por barcodes</li>
  <li>Unir pares solapados (<i>merging</i>)</li>
  <li>Retirar primers de PCR y quimeras</li>
  <li>Eliminar lecturas del huésped o de PhiX</li>
</ul>
</div>

<div class="panel amber" v-click>
<strong>Herramientas</strong>
<ul class="text-sm mt-2">
  <li><b>fastp</b>: todo en un paso, reporte HTML</li>
  <li><b>Trim Galore</b>: Cutadapt + FastQC</li>
  <li><b>Trimmomatic</b>: control fino por pasos</li>
</ul>
</div>

</div>

---
layout: lab
---

## Práctica · Preparar el entorno

```bash
conda create -n ngsqc -c conda-forge -c bioconda \
  fastqc multiqc fastp trim-galore
conda activate ngsqc
```

<div class="grid grid-cols-2 gap-5 mt-4">

<div class="panel">
<strong>📁 Datos del ejercicio</strong>
<ul class="text-sm mt-2">
  <li><code>aislado_R1.fastq.gz</code></li>
  <li><code>aislado_R2.fastq.gz</code></li>
</ul>
<small class="mt-2">Par Illumina de un aislado bacteriano. Sustituye los nombres por los de tu muestra.</small>
</div>

<div class="panel amber" v-click>
<strong>🔎 Verificación rápida</strong>

```bash
zcat aislado_R1.fastq.gz | head -n 8
echo $(( $(zcat aislado_R1.fastq.gz | wc -l) / 4 ))
```

<small>Muestra dos registros y cuenta lecturas (líneas ÷ 4).</small>
</div>

</div>

---
layout: lab
---

## 1 · Diagnosticar las lecturas originales

```bash {1|3|4}
mkdir -p qc/raw qc/clean clean

fastqc -t 2 -o qc/raw aislado_R1.fastq.gz aislado_R2.fastq.gz
multiqc qc/raw -o qc/raw -n multiqc_raw.html
```

<div class="grid grid-cols-3 gap-3 mt-4">
<div class="count" v-click><strong>fastqc</strong><small>Un reporte HTML por archivo FASTQ</small></div>
<div class="count" v-click><strong>multiqc</strong><small>Resume R1 y R2 en un solo reporte</small></div>
<div class="count" v-click><strong>-t 2</strong><small>Procesa dos archivos en paralelo</small></div>
</div>

<div class="warn mt-4" v-click>
<b>Registra:</b> número de lecturas por archivo, posición donde cae la calidad en R1 y R2, y adaptadores detectados.
</div>

---
layout: lab
---

## 2 · Filtrar el par con fastp

```bash {1-2|3|4|5}
fastp -i aislado_R1.fastq.gz -I aislado_R2.fastq.gz \
  -o clean/aislado_R1.fastq.gz -O clean/aislado_R2.fastq.gz \
  --detect_adapter_for_pe --cut_tail --cut_mean_quality 20 \
  --length_required 50 --thread 4 \
  --html qc/fastp.html --json qc/fastp.json
```

<div class="grid grid-cols-3 gap-3 mt-4">

<div class="panel" v-click>
<strong><code>--detect_adapter_for_pe</code></strong>
<small>Detecta adaptadores usando el solapamiento de R1 y R2.</small>
</div>

<div class="panel amber" v-click>
<strong><code>--cut_tail</code> · Q20</strong>
<small>Recorta el extremo 3′ con una ventana deslizante de calidad media 20.</small>
</div>

<div class="panel violet" v-click>
<strong><code>--length_required 50</code></strong>
<small>Descarta lecturas cortas; solo quedan pares completos.</small>
</div>

</div>

<p class="muted text-xs mt-3" v-click>Q20 y 50 nt son parámetros de práctica. Evalúa la pérdida de lecturas antes de adoptarlos en otro proyecto.</p>

---
layout: lab
---

## Alternativa · Trim Galore

```bash
trim_galore --paired --quality 20 --length 50 \
  --fastqc -o clean_tg/ \
  aislado_R1.fastq.gz aislado_R2.fastq.gz
```

<div class="grid grid-cols-2 gap-5 mt-4">

<div class="panel" v-click>
<strong>Qué hace</strong>
<ul class="text-sm mt-2">
  <li>Usa <b>Cutadapt</b> para recortar calidad y adaptadores</li>
  <li>Autodetecta el adaptador Illumina estándar</li>
  <li><code>--fastqc</code> ejecuta FastQC sobre la salida</li>
</ul>
</div>

<div class="panel amber" v-click>
<strong>Salida</strong>
<ul class="text-sm mt-2">
  <li><code>aislado_R1_val_1.fq.gz</code></li>
  <li><code>aislado_R2_val_2.fq.gz</code></li>
  <li>Reporte de recorte por archivo</li>
</ul>
</div>

</div>

<div class="warn mt-4" v-click>
Usa <b>una</b> herramienta en la práctica y documenta cuál elegiste y por qué.
</div>

---
layout: lab
---

## 3 · Comparar antes y después

```bash
fastqc -t 2 -o qc/clean clean/aislado_R1.fastq.gz clean/aislado_R2.fastq.gz
multiqc qc/raw qc/clean -o qc -n multiqc_comparacion.html
```

<div class="grid grid-cols-3 gap-3 mt-4">
<div class="step" v-click><b>Pares retenidos</b><small>Conteos antes y después en <code>fastp.html</code></small></div>
<div class="step" v-click><b>Adaptadores residuales</b><small>FastQC · Adapter content</small></div>
<div class="step" v-click><b>Longitudes finales</b><small>FastQC · Sequence length distribution</small></div>
</div>

<div class="stat-flow mt-5" v-click>
  <div><small>FASTQ crudos</small></div><i>→</i>
  <div><small>FastQC</small></div><i>→</i>
  <div><small>fastp</small></div><i>→</i>
  <div><small>FastQC</small></div><i>→</i>
  <div><small><b>Ensamblaje</b><br>clase 13</small></div>
</div>

---
layout: lab
---

## Entrega · Lecturas limpias

<div class="grid grid-cols-2 gap-6 mt-2">

<div>

<v-clicks>

1. Reportes <code>multiqc_raw.html</code> y <code>multiqc_comparacion.html</code>.
2. Tabla breve: lecturas, pares retenidos y longitud media antes y después.
3. Una decisión de limpieza justificada con un gráfico de FastQC.
4. Los dos FASTQ limpios, que se usarán en la clase 13.

</v-clicks>

</div>

<div>

<div class="panel green" v-click>
<strong>Criterios de evaluación</strong>
<ul class="text-sm mt-2">
  <li>¿Se interpreta R1 y R2 por separado?</li>
  <li>¿La decisión se apoya en un gráfico concreto?</li>
  <li>¿Se reporta cuánto dato se perdió?</li>
</ul>
</div>

<div class="warn mt-3" v-click>
Adjunta los <b>comandos usados</b> para que otra persona pueda reproducir la limpieza.
</div>

</div>

</div>

---
layout: theory
---

## Documentación y recursos

<div class="grid grid-cols-2 gap-4 mt-3">

<div class="panel">
<strong>🔬 Control de calidad</strong>
<ul class="text-sm mt-2">
  <li><a href="https://www.bioinformatics.babraham.ac.uk/projects/fastqc/Help/" target="_blank">FastQC · módulos</a></li>
  <li><a href="https://github.com/OpenGene/fastp" target="_blank">fastp · opciones y reportes</a></li>
  <li><a href="https://github.com/FelixKrueger/TrimGalore" target="_blank">Trim Galore · guía de uso</a></li>
  <li><a href="https://docs.seqera.io/multiqc" target="_blank">MultiQC · documentación</a></li>
</ul>
</div>

<div class="panel violet">
<strong>📚 Fundamentos NGS</strong>
<ul class="text-sm mt-2">
  <li><a href="https://franciscoascue.github.io/Rgenomics/modulo7.html" target="_blank">Genomics web · Fundamentos de NGS</a></li>
  <li><a href="https://www.illumina.com/science/technology/next-generation-sequencing/sequencing-technology.html" target="_blank">Illumina · tecnología de secuenciación</a></li>
  <li><a href="https://www.bioinformatics.babraham.ac.uk/projects/fastqc/good_sequence_short_fastqc.html" target="_blank">FastQC · ejemplo de buenos datos</a></li>
  <li><a href="https://www.bioinformatics.babraham.ac.uk/projects/fastqc/bad_sequence_fastqc.html" target="_blank">FastQC · ejemplo de malos datos</a></li>
</ul>
</div>

</div>

<div class="panel amber mt-4">
<strong>📖 Lectura recomendada</strong>
<small>Bentley et al. (2008) · <i>Accurate whole human genome sequencing using reversible terminator chemistry.</i> Nature, 456, 53–59.</small>
</div>
