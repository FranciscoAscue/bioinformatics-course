---
theme: academic
layout: course-cover
title: Interpretación del docking molecular
author: Francisco Ascue
week: Semana 15
unit: Unidad 2 · Modelado
colorSchema: auto
transition: slide-left
mdc: true
drawings:
  persist: false
background: /images/sanger/dna-helix-cover.jpg
imageCredit: Unsplash · National Cancer Institute
imageSource: https://unsplash.com/photos/purple-and-pink-dna-illustration-M4jkB3JHmPA
---

# Interpretación del docking molecular

<p class="lead">Qué recibe AutoDock Vina y cómo leer sus resultados.</p>

---
layout: visual-right
image: /images/docking/1iep.png
fit: contain
credit: PDBe · estructura PDB 1IEP
sourceUrl: https://www.ebi.ac.uk/pdbe/entry/pdb/1iep
---

## Una proteína y un ligando

En la estructura **1IEP**, el imatinib ocupa un bolsillo de la proteína c-Abl.

- **Receptor** · la proteína c-Abl.
- **Ligando** · el imatinib.
- **Pose** · la posición, orientación y forma que adopta el ligando en el bolsillo.

Vina explora distintas poses y las ordena según su puntuación.

---
layout: theory
---

## Qué entra y qué sale de Vina

```mermaid
flowchart LR
  A["Receptor preparado<br/>receptor.pdbqt"] --> V["AutoDock Vina"]
  B["Ligando preparado<br/>ligando.pdbqt"] --> V
  C["Caja de búsqueda<br/>centro y tamaño en Å"] --> V
  V --> D["Archivo de poses<br/>poses.pdbqt"]
  V --> E["Tabla en la terminal<br/>puntuación y RMSD"]
  style V fill:#164e63,color:#fff
  style D fill:#065f46,color:#fff
  style E fill:#065f46,color:#fff
```

La **caja** delimita la región donde Vina busca poses. En este ejemplo, la centramos en el bolsillo que ocupa el imatinib en 1IEP.

---
layout: theory
---

## Cómo leer la tabla de resultados

Ejemplo ilustrativo de tres poses del mismo ligando.

```text
mode | affinity | dist from best mode
     | kcal/mol | rmsd l.b. | rmsd u.b.
   1       -8.7       0.000       0.000
   2       -8.1       1.234       2.100
   3       -7.5       3.010       5.430
```

- **Mode** identifica cada pose.
- **Affinity** es la puntuación estimada. Vina coloca primero el valor más negativo.
- **RMSD** mide la diferencia geométrica respecto a la pose 1. Las dos columnas indican los límites inferior y superior en Å.

---
layout: theory
---

## ¿Qué significa que la pose 1 tenga RMSD cero?

La pose 1 se compara consigo misma. Para saber si reproduce la orientación experimental hay que compararla con el imatinib de **1IEP**.

| Resultado | Interpretación |
|---|---|
| Pose 1 · −8.7 kcal/mol | Es la mejor puntuada por Vina. |
| Pose 2 · −8.1 kcal/mol | Queda a 0.6 kcal/mol de la primera. |
| Pose 3 · RMSD mínimo de 3.01 Å | Su geometría difiere más de la primera que la de la pose 2. |

La puntuación por sí sola no demuestra unión ni actividad biológica.

---

## Práctica · Interpretar una salida de Vina

Usa la tabla de las tres poses para responder en parejas.

1. ¿Qué pose revisarías primero y qué dato respalda tu elección?
2. ¿Cuál de las otras dos poses se parece más a la primera según los intervalos de RMSD?
3. Para comprobar si el imatinib ocupa el bolsillo como en 1IEP, ¿qué estructuras compararías?

**Entrega** · Tres respuestas breves. Cita un valor de la tabla en las dos primeras.

[Tutorial de AutoDock Vina](https://autodock-vina.readthedocs.io/en/latest/docking_basic.html) · [Estructura 1IEP](https://www.rcsb.org/structure/1IEP)
