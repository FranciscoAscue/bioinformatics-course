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

<p class="lead">Fundamentos clásicos de reconstrucción genómica, grafos de De Bruijn, ensamblaje con SPAdes y evaluación con QUAST.</p>

<!-- [sin clic] Conectar con la clase 12: ya tenemos lecturas limpias R1/R2 y ahora debemos reconstruir el genoma. -->

---
layout: statement
class: glow-right
---

<div class="eyebrow">Pregunta guía</div>

# ¿Referencia o *de novo*?

## Un N50 alto puede esconder uniones falsas; una referencia cercana puede ocultar genes propios del aislado.

<!-- [pregunta] Si hoy recibes 2 millones de lecturas Illumina de una bacteria ambiental, ¿las alineas a una referencia o las ensamblas desde cero? -->

---
layout: visual-right
image: /images/assembly/shotgun.png
fit: contain
credit: Wikimedia Commons · Shotgun sequencing · CC BY-SA 3.0
sourceUrl: https://commons.wikimedia.org/wiki/File:Shotgun_sequencing.svg
---

## El problema del ensamblaje (*shotgun*)

Un secuenciador no lee un cromosoma de extremo a extremo: lee **millones de fragmentos cortos** tomados al azar de muchas copias del mismo genoma.

<v-clicks>

- **Fragmentación aleatoria:** múltiples copias se rompen en puntos distintos.
- **Solapamiento:** fragmentos vecinos comparten extremos idénticos.
- **Reconstrucción:** unir las piezas solapadas para inferir la secuencia original.

</v-clicks>

<div class="warn mt-3" v-click>
Como armar un rompecabezas donde <b>varias copias del mismo libro</b> fueron trituradas, faltan algunas frases y existen párrafos repetidos.
</div>

<!-- [sin clic] Señalar en la figura cómo dos copias del mismo ADN se rompen en posiciones diferentes y permiten detectar el solapamiento GATT. -->

---
layout: visual-right
image: /images/assembly/tiling-path.png
fit: contain
credit: Wikimedia Commons · BAC tiling path · Dominio público
sourceUrl: https://commons.wikimedia.org/wiki/File:Tiling_path.svg
---

## Perspectiva histórica · De BACs a WGS

<v-clicks>

- **Shotgun jerárquico (Proyecto Genoma Humano):** clonar fragmentos grandes (~150 kb) en **BACs**, mapear un *tiling path* mínimo sobre el cromosoma y secuenciar cada clon por separado.
- **Whole-Genome Shotgun (WGS):** fragmentar directamente todo el genoma y delegar la reconstrucción a algoritmos (Venter et al., 1998–2001).
- **Era NGS:** millones de lecturas cortas (50–300 nt) hicieron del ensamblaje un problema de **grafos a gran escala**.

</v-clicks>

<!-- [pausa] Contrastar el costo de construir bibliotecas BAC frente a la dificultad computacional del WGS directo. -->

---
layout: theory
---

## Dos estrategias según la pregunta biológica

<div class="grid grid-cols-2 gap-5 mt-3">

<div class="panel" v-click>
<strong>🧩 Ensamblaje <em>de novo</em></strong>
<ul class="mt-2 text-sm">
  <li>Reconstruye secuencias <b>solo a partir de las lecturas</b></li>
  <li>Produce <b>contigs</b> y, si hay evidencia de pares, <b>scaffolds</b></li>
  <li>Recupera plásmidos, islas genómicas y genes ausentes en la referencia</li>
  <li>Exige mayor cobertura y sufre con regiones repetitivas</li>
</ul>
</div>

<div class="panel amber" v-click>
<strong>🧭 Guiado por referencia (mapeo)</strong>
<ul class="mt-2 text-sm">
  <li>Alinea las lecturas contra un <b>genoma conocido</b></li>
  <li>Produce un alineamiento (BAM) y un <b>consenso</b> o lista de variantes</li>
  <li>Más rápido y efectivo con menor profundidad</li>
  <li>Sesgado hacia la referencia: omite inserciones grandes o regiones nuevas</li>
</ul>
</div>

</div>

<div class="warn mt-4" v-click>
En especies con genomas plásticos (p. ej. bacterias con amplio <b>pangenoma</b>), el ensamblaje <em>de novo</em> evita perder el genoma accesorio.
</div>

<!-- [pregunta] ¿Qué estrategia usarías para detectar un plásmido de resistencia nuevo? ¿Y para rastrear SNVs en un brote conocido? -->

---
layout: section
transition: fade-out
---

# Ensamblaje *de novo*

De lecturas cortas a contigs, scaffolds y grafos de ensamblaje.

---
layout: visual-right
image: /images/assembly/de-novo.png
fit: contain
credit: Wikimedia Commons · De novo genome assembly · CC BY-SA 4.0
sourceUrl: https://commons.wikimedia.org/wiki/File:De_novo_assembly.png
---

## Jerarquía del ensamblaje

<v-clicks>

1. **Lecturas (*reads*):** secuencias crudas o filtradas del secuenciador (FASTQ).
2. **Contigs:** secuencias continuas sin ambigüedades de posición, formadas por lecturas solapadas.
3. **Scaffolds:** contigs ordenados y orientados mediante evidencia de enlace, separados por brechas (**N**).
4. **Cromosoma completo:** objetivo final tras cerrar brechas (*gap filling*) o usar lecturas largas.

</v-clicks>

<!-- [sin clic] Recorrer la figura de arriba hacia abajo: en Illumina de lecturas cortas normalmente llegamos a contigs y scaffolds, rara vez a un único cromosoma circular. -->

---
layout: visual-right
image: /images/assembly/contigs-scaffolds.png
fit: contain
credit: Wikimedia Commons · Contigs and scaffolds · CC BY-SA 4.0
sourceUrl: https://commons.wikimedia.org/wiki/File:Contig_scaffold.png
---

## Contigs, scaffolds y el rol de los pares

<div class="panel mt-2" v-click>
<strong>Contig</strong>
<small>Secuencia ensamblada continua con cobertura directa de lecturas.</small>
</div>

<div class="panel amber mt-3" v-click>
<strong>Scaffold</strong>
<small>Dos o más contigs unidos con orden, orientación y distancia estimada, pero con una brecha representada por <code>NNNN…</code>.</small>
</div>

<div class="panel violet mt-3" v-click>
<strong>¿Cómo se enlazan dos contigs?</strong>
<small>Cuando <b>R1</b> cae al final del Contig 1 y su pareja <b>R2</b> al inicio del Contig 2, el tamaño conocido del inserto permite ordenarlos.</small>
</div>

<!-- [límite] Un scaffold más largo no siempre significa más secuencia conocida: puede estar inflado por cadenas largas de N. -->

---
layout: theory
---

## Dos familias clásicas de algoritmos

<div class="grid grid-cols-2 gap-5 mt-3">

<div class="panel" v-click>
<strong>🔗 Overlap-Layout-Consensus (OLC)</strong>
<ul class="mt-2 text-sm">
  <li><b>Nodos:</b> cada lectura completa</li>
  <li><b>Aristas:</b> solapamientos entre pares de lecturas</li>
  <li><b>Problema:</b> camino <b>Hamiltoniano</b> (visitar cada nodo una vez)</li>
  <li><b>Uso clásico:</b> Sanger, PacBio y Nanopore (pocas lecturas, largas)</li>
</ul>
</div>

<div class="panel violet" v-click>
<strong>🕸️ Grafos de De Bruijn (DBG)</strong>
<ul class="mt-2 text-sm">
  <li><b>Nodos:</b> subcadenas de longitud <code>k−1</code></li>
  <li><b>Aristas:</b> cada <code>k-mer</code> extraído de las lecturas</li>
  <li><b>Problema:</b> camino <b>Euleriano</b> (recorrer cada arista una vez)</li>
  <li><b>Uso clásico:</b> Illumina (millones de lecturas cortas y exactas)</li>
</ul>
</div>

</div>

<div class="warn mt-4" v-click>
Comparar todas las lecturas contra todas en OLC escala como <b>O(n²)</b>; con 10⁷ lecturas Illumina resulta inviable. El grafo de De Bruijn colapsa redundancias en <b>tiempo casi lineal</b>.
</div>

<!-- [clic 1] Recordar que el camino Hamiltoniano es NP-difícil, mientras que el camino Euleriano tiene solución eficiente (teorema de Euler, 1736; Pevzner et al., 2001). -->

---
layout: visual-right
image: /images/assembly/olc.png
fit: contain
credit: Wikimedia Commons · Overlap-Layout-Consensus · CC BY-SA 4.0
sourceUrl: https://commons.wikimedia.org/wiki/File:Overlap-layout-consensus.png
---

## Enfoque clásico · OLC en tres pasos

<v-clicks>

1. **Overlap:** alinear todos los pares de lecturas para encontrar sufijos y prefijos coincidentes (p. ej. alineamiento semiglobal).
2. **Layout:** construir el grafo de solapamientos, simplificar aristas transitivas y ordenar las lecturas en un trazado continuo.
3. **Consensus:** alinear las lecturas apiladas en cada columna y llamar la base mayoritaria.

</v-clicks>

<p class="muted text-xs mt-3" v-click>Ensambladores clásicos: <b>Celera</b>, <b>CAP3</b> y, en la era de lecturas largas, <b>Canu</b> y <b>hifiasm</b> (variantes con <em>string graphs</em>).</p>

<!-- [sin clic] Mostrar cómo el color del gradiente en la figura representa la posición oculta en la secuencia original. -->

---
layout: theory
---

## De lecturas a contigs con De Bruijn

```mermaid
flowchart LR
  A["📄 FASTQ pareados"] --> B["✂️ k-mers"]
  B --> C["🕸️ Grafo de De Bruijn"]
  C --> D["🧭 Simplificación y caminos"]
  D --> E["🧩 Contigs"]
  E --> F["🪜 Scaffolds"]

  style A fill:#0d1b2d,stroke:#6ea8ff,color:#eef6ff
  style B fill:#0d1b2d,stroke:#f7c75c,color:#eef6ff
  style C fill:#0d1b2d,stroke:#a78bfa,color:#eef6ff
  style D fill:#0d1b2d,stroke:#38d9d1,color:#eef6ff
  style E fill:#0d1b2d,stroke:#70d6a8,color:#eef6ff
  style F fill:#0d1b2d,stroke:#70d6a8,color:#eef6ff
```

<div class="grid grid-cols-3 gap-3 mt-5">
<div class="step" v-click><b>1 · Descomponer</b><small>Cada lectura de longitud <i>L</i> genera <i>L − k + 1</i> k-mers consecutivos</small></div>
<div class="step" v-click><b>2 · Colapsar</b><small>k-mers idénticos de distintas lecturas se funden en una sola arista con su conteo</small></div>
<div class="step" v-click><b>3 · Recorrer</b><small>Los tramos sin bifurcaciones se extraen como <b>unitigs / contigs</b></small></div>
</div>

<!-- [clic 2] Resaltar que la profundidad queda registrada como el peso (frecuencia) de cada k-mer en el grafo. -->

---
layout: theory
---

## Un grafo de De Bruijn pequeño (k = 3)

<div class="fq mt-2">
  <span class="h">Lecturas:</span>  <span class="s">ATGC</span>   <span class="s">TGCA</span><br>
  <span class="h">3-mers:</span>    <span class="q">ATG</span>    <span class="q">TGC</span>    <span class="q">GCA</span>
</div>

<div class="mt-4" v-click>

```mermaid
flowchart LR
  AT["AT"] -->|ATG| TG["TG"]
  TG -->|TGC| GC["GC"]
  GC -->|GCA| CA["CA"]

  style AT fill:#0d1b2d,stroke:#38d9d1,color:#eef6ff
  style TG fill:#0d1b2d,stroke:#38d9d1,color:#eef6ff
  style GC fill:#0d1b2d,stroke:#38d9d1,color:#eef6ff
  style CA fill:#0d1b2d,stroke:#38d9d1,color:#eef6ff
```

</div>

<div class="grid grid-cols-2 gap-4 mt-4">

<div class="panel" v-click>
<strong>Regla de construcción</strong>
<small>Cada <code>k-mer</code> es una arista dirigida desde su <b>prefijo</b> de longitud <code>k−1</code> hacia su <b>sufijo</b> de longitud <code>k−1</code>.</small>
</div>

<div class="panel green" v-click>
<strong>Reconstrucción</strong>
<small>Al recorrer el camino Euleriano y tomar la primera base de cada transición se recupera exactamente <b>ATGCA</b>.</small>
</div>

</div>

<!-- [pizarra] Pedir a los estudiantes qué pasa si agregamos la lectura GCAT: aparece una arista CA -> AT y se forma un ciclo. -->

---
layout: theory
---

## Qué complica el grafo en datos reales

<div class="grid grid-cols-2 gap-4 mt-3">

<div class="panel" v-click>
<strong>🌿 Puntas (<em>tips</em>)</strong>
<small>Errores cerca de los extremos de una lectura crean ramas cortas de baja cobertura que mueren sin salida. El ensamblador las poda.</small>
</div>

<div class="panel amber" v-click>
<strong>🫧 Burbujas (<em>bubbles</em>)</strong>
<small>Un error interno o un sitio heterocigoto abre dos caminos paralelos que vuelven a unirse. Se colapsan eligiendo el camino con mayor soporte.</small>
</div>

<div class="panel violet" v-click>
<strong>🔁 Repeticiones</strong>
<small>Si una secuencia repetida (operones rRNA, transposones, satélites) es más larga que <code>k</code>, el grafo se enreda y el contig se corta.</small>
</div>

<div class="panel green" v-click>
<strong>🕳️ Brechas de cobertura</strong>
<small>Si ningún k-mer cubre una posición del genoma (por azar o sesgo de GC), el grafo se desconecta en dos componentes.</small>
</div>

</div>

<p class="muted text-xs mt-3" v-click>Por eso la limpieza de la semana 12 importa: menos errores en 3′ significa menos puntas y burbujas falsas en el grafo.</p>

<!-- [clic 3] Enfatizar que las repeticiones más largas que el tamaño de inserto solo se resuelven con lecturas largas (PacBio/Nanopore). -->

---
layout: theory
---

## Elección de *k* y estrategia multi-*k*

<div class="grid grid-cols-2 gap-5 mt-3">

<div class="panel amber" v-click>
<strong><code>k</code> pequeño (p. ej. 21)</strong>
<ul class="mt-2 text-sm">
  <li><b>Ventaja:</b> tolera mejor zonas de baja cobertura y errores dispersos</li>
  <li><b>Riesgo:</b> muchas repeticiones cortas colapsan el grafo y fragmentan el ensamblaje</li>
</ul>
</div>

<div class="panel" v-click>
<strong><code>k</code> grande (p. ej. 77–127)</strong>
<ul class="mt-2 text-sm">
  <li><b>Ventaja:</b> resuelve repeticiones más largas y distingue mejor contextos locales</li>
  <li><b>Riesgo:</b> un solo error destruye <code>k</code> k-mers; requiere lecturas largas y alta cobertura</li>
</ul>
</div>

</div>

<div class="stat-flow mt-5" v-click>
  <div><small>k = 21</small><strong>conecta brechas</strong></div><i>→</i>
  <div><small>k = 33</small><strong>refina</strong></div><i>→</i>
  <div><small>k = 55</small><strong>desenreda</strong></div><i>→</i>
  <div><small>k = 77</small><strong>resuelve repeticiones</strong></div>
</div>

<p class="muted text-xs mt-3 text-center" v-click><b>SPAdes</b> usa un enfoque iterativo <b>multi-k</b>: combina la conectividad de k pequeños con la especificidad de k grandes.</p>

<!-- [pregunta] ¿Qué valor de k es el máximo posible si tus lecturas limpias miden 100 nt? (Siempre menor que la longitud de lectura; además suele elegirse impar para evitar palíndromos autocomplementarios). -->

---
layout: theory
---

## Profundidad, cobertura y Lander-Waterman

<div class="grid grid-cols-2 gap-5 mt-2">

<div class="formula" v-click>
<strong>Profundidad media (C)</strong>

$$C = \frac{N \times L}{G}$$

<small><i>N</i>: número de lecturas · <i>L</i>: longitud media · <i>G</i>: tamaño del genoma</small>
</div>

<div class="formula violet" v-click>
<strong>Modelo de Lander-Waterman (1988)</strong>

$$P(0\text{ lecturas}) = e^{-C}$$

<small>Fracción esperada del genoma sin cubrir bajo muestreo Poisson uniforme</small>
</div>

</div>

<div class="grid grid-cols-3 gap-3 mt-4">
<div class="count" v-click><strong>30×</strong><small>150 Mb útiles en un genoma de 5 Mb</small></div>
<div class="count" v-click><strong>0,0045 %</strong><small>sin cubrir a 10× (≈ 225 pb en 5 Mb)</small></div>
<div class="count" v-click><strong>~30–50×</strong><small>rango típico para bacterias Illumina</small></div>
</div>

<div class="warn mt-3" v-click>
La profundidad media es un promedio: sesgos de contenido <b>GC</b> y regiones repetitivas producen zonas con 5× y otras con 100×.
</div>

<!-- [límite] Lander-Waterman asume muestreo perfectamente uniforme; en datos reales el sesgo de amplificación PCR aumenta las brechas. -->

---
layout: section
transition: fade-out
---

# Evaluación del ensamblaje

Un buen ensamblaje no se juzga solo por el tamaño de sus contigs.

---
layout: theory
---

## Métricas de contigüidad · N50, L50 y N90

<div class="mt-2">
<img src="/images/assembly/assembly-stats.png" class="img-card mx-auto" style="max-height:225px; object-fit:contain" alt="Diagrama de cálculo de N50, L50 y N90" />
<p class="muted text-xs mt-1 text-center">Wikimedia Commons · <i>Assembly stats (N50, L50, N90)</i> · CC BY-SA 4.0</p>
</div>

<div class="grid grid-cols-3 gap-3 mt-3">

<div class="panel" v-click>
<strong>N50 = 8</strong>
<small>Ordenados de mayor a menor (suma = 54), el contig donde se alcanza el <b>50 %</b> (27) mide <b>8</b>.</small>
</div>

<div class="panel amber" v-click>
<strong>L50 = 3</strong>
<small>Número mínimo de contigs necesarios para cubrir el 50 % del ensamblaje (aquí: #1, #2 y #3).</small>
</div>

<div class="panel violet" v-click>
<strong>N90 = 4</strong>
<small>Longitud del contig al alcanzar el 90 % (48,6). Refleja qué tan fragmentada está la cola.</small>
</div>

</div>

<!-- [pausa] Verificar el cálculo en voz alta: 10 + 9 = 19 (< 27); 10 + 9 + 8 = 27 (>= 27), por tanto N50 = 8 y L50 = 3. -->

---
layout: visual-right
image: /images/assembly/icarus-contig-sizes.png
fit: contain
credit: Icarus · Mikheenko et al. (2016), ejemplo con Bombus impatiens
sourceUrl: https://quast.sourceforge.net/icarus.html
---

## Inspeccionar contigs con Icarus (QUAST)

Icarus genera una vista interactiva que ordena los contigs por tamaño y marca los umbrales de contigüidad.

<v-clicks>

- **Distribución global:** distingue si la mayoría del genoma está en pocos contigs largos o repartida en cientos de fragmentos.
- **Longitud total:** compárala con el tamaño esperado del organismo (¿falta genoma o hay contaminación?).
- **Con referencia (`-r`):** QUAST agrega **Genome fraction**, **NGA50** y conteo de **misassemblies** (quimeras, inversiones, translocaciones).

</v-clicks>

<div class="warn mt-3" v-click>
Un N50 muy alto puede coexistir con <b>ensamblajes incorrectos</b>: contigüidad ≠ exactitud.
</div>

<!-- [sin clic] Mostrar la barra horizontal de contigs en Icarus y explicar por qué el umbral --min-contig 500 filtra ruido muy corto. -->

---
layout: theory
---

## Más allá de N50 · Tres ejes de calidad

<div class="grid grid-cols-3 gap-4 mt-4">

<div class="panel" v-click>
<strong>1 · Contigüidad</strong>
<small class="mt-1">¿Qué tan continuas son las piezas?</small>
<ul class="text-sm mt-2">
  <li>N50, L50, contig más largo</li>
  <li>Número de contigs ≥ 500 pb</li>
  <li>Herramienta: <b>QUAST</b></li>
</ul>
</div>

<div class="panel green" v-click>
<strong>2 · Completitud biológica</strong>
<small class="mt-1">¿Están los genes conservados esperados?</small>
<ul class="mt-2 text-sm">
  <li>Ortólogos universales de copia única</li>
  <li>Detecta genes completos, fragmentados o duplicados</li>
  <li>Herramientas: <b>BUSCO</b>, <b>CheckM</b></li>
</ul>
</div>

<div class="panel amber" v-click>
<strong>3 · Exactitud y pureza</strong>
<small class="mt-1">¿Hay errores o contaminación?</small>
<ul class="text-sm mt-2">
  <li>Contenido %GC coherente con la especie</li>
  <li>Cobertura uniforme al remapear lecturas</li>
  <li>Ausencia de <i>misassemblies</i></li>
</ul>
</div>

</div>

<div class="warn mt-5" v-click>
Si un genoma bacteriano esperado de 4,5 Mb ensambla en <b>8,2 Mb</b> con muchos genes BUSCO duplicados, sospecha de <b>mezcla de cepas o contaminación</b>.
</div>

<!-- [pregunta] ¿Qué te diría un N50 excelente (200 kb) acompañado de un BUSCO completo del 60 %? -->

---
layout: section
transition: fade-out
---

# Mapeo por referencia

Cómo alinear millones de lecturas a un genoma conocido y cuándo preferirlo.

---
layout: visual-right
image: /images/assembly/mapping-reads.png
fit: contain
credit: Wikimedia Commons · Mapping paired-end reads to a reference · CC BY-SA 3.0
sourceUrl: https://commons.wikimedia.org/wiki/File:Mapping_Reads.png
---

## Mapeo de lecturas pareadas

¿Por qué no usamos BLAST o MAFFT para mapear millones de lecturas NGS? Porque no escalan al volumen de Illumina.

<v-clicks>

- **Índice del genoma (BWT / FM-index):** `Bowtie2` y `BWA-MEM` comprimen e indexan la referencia mediante la **transformada de Burrows-Wheeler** para búsquedas rápidas de semillas.
- **Pares concordantes:** R1 y R2 mapean en la orientación esperada y a la distancia coherente con el inserto.
- **Pares discordantes:** señalan posibles inserciones, deleciones o reordenamientos estructurales.

</v-clicks>

<!-- [sin clic] Señalar en la figura los bloques rojos (extremos secuenciados R1 y R2) y la línea azul (fragmento interno no leído). -->

---
layout: theory
---

## Del alineamiento SAM/BAM al consenso

```mermaid
flowchart LR
  A["FASTQ limpios"] --> B["Bowtie2 / BWA-MEM"]
  B --> C["SAM (texto)"]
  C --> D["samtools sort"]
  D --> E["BAM ordenado + .bai"]
  E --> F["Consenso / Variantes"]

  style A fill:#0d1b2d,stroke:#6ea8ff,color:#eef6ff
  style B fill:#0d1b2d,stroke:#f7c75c,color:#eef6ff
  style C fill:#0d1b2d,stroke:#9db0c8,color:#eef6ff
  style D fill:#0d1b2d,stroke:#a78bfa,color:#eef6ff
  style E fill:#0d1b2d,stroke:#38d9d1,color:#eef6ff
  style F fill:#0d1b2d,stroke:#70d6a8,color:#eef6ff
```

<div class="grid grid-cols-3 gap-3 mt-4">

<div class="panel" v-click>
<strong>SAM vs BAM</strong>
<small><b>SAM</b> es texto plano tabulado (pesado). <b>BAM</b> es su versión binaria comprimida; ordenada e indexada (<code>.bai</code>) permite acceso rápido por coordenada.</small>
</div>

<div class="panel amber" v-click>
<strong>Campos clave</strong>
<small><code>FLAG</code> (par, hebra, mapeado), <code>POS</code> (posición 1-based), <code>MAPQ</code> (confianza del mapeo) y <code>CIGAR</code> (p. ej. <code>148M2I</code>, <code>70M1D79M</code>).</small>
</div>

<div class="panel green" v-click>
<strong>Puente a semana 14</strong>
<small>A partir del BAM ordenado obtendremos <b>llamado de variantes (VCF)</b> y secuencias consenso con criterios de profundidad y frecuencia.</small>
</div>

</div>

<!-- [clic 2] Explicar brevemente los códigos CIGAR más comunes: M (alineamiento/match o mismatch), I (inserción en la lectura), D (deleción en la lectura), S (soft-clipping). -->

---
layout: section
transition: fade-out
---

# Laboratorio práctico

Ensamblar el aislado de la semana 12 con SPAdes y evaluar el efecto del filtrado con QUAST.

---
layout: lab
---

## 1 · Ensamblar las lecturas limpias con SPAdes

Continúa con el mismo aislado bacteriano y los FASTQ limpios de la clase 12.

```bash {1-2|3|4}
spades.py --isolate \
  -1 clean/aislado_R1.fastq.gz -2 clean/aislado_R2.fastq.gz \
  -t 4 -m 8 \
  -o spades_clean
```

<div class="grid grid-cols-3 gap-3 mt-4">

<div class="panel" v-click>
<strong><code>--isolate</code></strong>
<small>Modo recomendado para aislados bacterianos con alta cobertura uniforme.</small>
</div>

<div class="panel amber" v-click>
<strong><code>-t 4 -m 8</code></strong>
<small>Hilos de CPU y límite de RAM (GB). Ajusta ambos a los recursos de tu máquina.</small>
</div>

<div class="panel violet" v-click>
<strong>Salidas principales</strong>
<small><code>spades.log</code> (traza y k usados), <code>contigs.fasta</code> y <code>scaffolds.fasta</code>.</small>
</div>

</div>

<!-- [demo] Revisar en spades_clean/spades.log qué valores de k seleccionó automáticamente SPAdes según la longitud de las lecturas. -->

---
layout: lab
---

## 2 · Evaluar contigüidad con QUAST

```bash
quast.py spades_clean/contigs.fasta \
  --min-contig 500 -o quast_clean
```

<div class="grid grid-cols-2 gap-5 mt-4">

<div>

| Métrica | Qué describe |
|---|---|
| **# contigs** | Fragmentación bajo el umbral (≥ 500 pb) |
| **Total length** | Bases ensambladas en contigs incluidos |
| **Largest contig** | Longitud del segmento continuo mayor |
| **N50 / L50** | Contigüidad central y número de contigs al 50 % |
| **GC (%)** | Composición de bases frente a lo esperado |

</div>

<div class="panel amber" v-click>
<strong>Ejercicio rápido de verificación</strong>
<p class="text-sm mt-2">Si un mini-ensamblaje produce contigs de <b>6, 4 y 2 kb</b>:</p>
<ul class="text-sm mt-1">
  <li>Longitud total = <b>12 kb</b> (50 % = 6 kb)</li>
  <li><b>N50 = 6 kb</b> · <b>L50 = 1</b></li>
</ul>
<small class="mt-2">Comprueba siempre si los contigs muy cortos (&lt; 500 pb) distorsionan tu conteo.</small>
</div>

</div>

<!-- [pausa] Abrir quast_clean/report.html y quast_clean/icarus.html para inspeccionar visualmente los contigs. -->


---
layout: lab
---

## Entrega · Informe de ensamblaje

<div class="grid grid-cols-2 gap-6 mt-2">

<div>

<v-clicks>

1. Identifica el par de lecturas (accesión/muestra) y documenta el filtrado aplicado en la semana 12.
2. Entrega `contigs.fasta`, los comandos de SPAdes y QUAST y el reporte.
3. Interpreta **longitud total**, **número de contigs**, **N50**, **L50** y **%GC**.
4. Explica **qué verificarías antes de anotar genes** (p. ej. completitud o contaminación).

</v-clicks>

</div>

<div>

<div class="panel green" v-click>
<strong>Criterios de evaluación</strong>
<ul class="text-sm mt-2">
  <li>¿Se distingue correctamente <code>contigs.fasta</code> de <code>scaffolds.fasta</code>?</li>
  <li>¿Se indica el umbral <code>--min-contig</code>?</li>
  <li>¿Se declara al menos un límite de usar solo métricas de contigüidad?</li>
</ul>
</div>

<div class="warn mt-3" v-click>
Conserva tu archivo <b><code>contigs.fasta</code></b> y las lecturas limpias: en la <b>semana 14</b> trabajaremos variantes y anotación genómica.
</div>

</div>

</div>

<!-- [límite] Recordar a los estudiantes que la evaluación con QUAST sin referencia no puede detectar quimeras ni confirmar la identidad taxonómica del aislado. -->

---
layout: theory
---

## Documentación y fundamentos clásicos

<div class="grid grid-cols-2 gap-4 mt-3">

<div class="panel">
<strong>🛠️ Herramientas de la clase</strong>
<ul class="text-sm mt-2">
  <li><a href="https://github.com/ablab/spades" target="_blank">SPAdes · documentación y manual</a></li>
  <li><a href="https://github.com/ablab/quast/blob/master/manual.html" target="_blank">QUAST · manual de métricas</a></li>
  <li><a href="https://quast.sourceforge.net/icarus.html" target="_blank">Icarus · visualización de contigs</a></li>
  <li><a href="https://busco.ezlab.org/" target="_blank">BUSCO · evaluación de completitud</a></li>
</ul>
</div>

<div class="panel violet">
<strong>📚 Artículos fundacionales</strong>
<ul class="text-sm mt-2">
  <li><b>Lander & Waterman (1988)</b> · <i>Genomic mapping by fingerprinting random clones</i> (Genomics)</li>
  <li><b>Pevzner, Tang & Waterman (2001)</b> · <i>An Eulerian path approach to DNA fragment assembly</i> (PNAS)</li>
  <li><b>Compeau, Pevzner & Tesler (2011)</b> · <i>How to apply de Bruijn graphs to genome assembly</i> (Nat. Biotechnol.)</li>
  <li><b>Bankevich et al. (2012)</b> · <i>SPAdes: A new genome assembly algorithm</i> (J. Comput. Biol.)</li>
  <li><b>Gurevich et al. (2013)</b> · <i>QUAST: quality assessment tool for genome assemblies</i> (Bioinformatics)</li>
</ul>
</div>

</div>

<div class="panel amber mt-4">
<strong>➡️ Próxima clase · Semana 14</strong>
<small>Variantes y anotación: de las lecturas alineadas a un VCF filtrado y a la predicción de genes y efectos funcionales.</small>
</div>
