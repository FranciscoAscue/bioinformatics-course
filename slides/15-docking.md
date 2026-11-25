---
theme: academic
layout: course-cover
title: Docking molecular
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

# Docking molecular

<p class="lead">Evaluar una pose de unión y documentar un redocking con AutoDock Vina.</p>

---
layout: theory
---

## Qué estima el docking

| Concepto | Significado |
|---|---|
| Receptor | Estructura que contiene el sitio de unión |
| Ligando | Molécula cuya colocación se explora |
| Pose | Posición, orientación y conformación del ligando |
| Puntuación | Estimación del modelo para ordenar poses |

En el ejercicio el receptor se mantiene rígido y se explora la flexibilidad del ligando. La puntuación ayuda a comparar poses bajo el mismo protocolo.

---
layout: visual-right
image: /images/docking/1iep.png
fit: contain
credit: PDBe · estructura PDB 1IEP
sourceUrl: https://www.ebi.ac.uk/pdbe/entry/pdb/1iep
---

## Caso de práctica · Complejo c-Abl e imatinib

Usaremos el ejemplo **1IEP** del tutorial oficial de AutoDock Vina.

- El complejo experimental aporta una pose de referencia.
- El **redocking** vuelve a colocar el ligando en el sitio conocido.
- La comparación evalúa si esta configuración recupera una geometría parecida para ese complejo.

---

## Archivos de entrada y caja de búsqueda

```mermaid
flowchart LR
  A["Complejo experimental"] --> B["Receptor PDBQT"]
  A --> C["Ligando PDBQT"]
  A --> D["Centro y tamaño de caja"]
  B --> E["Vina"]
  C --> E
  D --> E
  E --> F["Poses y puntuaciones"]
```

Usa los archivos preparados del tutorial. Cuando prepares tus propios archivos con Meeko, documenta estados de protonación, hidrógenos, componentes conservados y enlaces rotables.

---
layout: lab
---

## 1 · Ejecutar el redocking

En la carpeta del ejemplo oficial, usa los PDBQT de 1IEP y las coordenadas de caja del tutorial.

```bash
set -o pipefail
vina --receptor 1iep_receptor.pdbqt --ligand 1iep_ligand.pdbqt \
  --center_x 15.190 --center_y 53.903 --center_z 16.917 \
  --size_x 20 --size_y 20 --size_z 20 \
  --exhaustiveness 32 --seed 42 --out poses.pdbqt | tee vina.log
```

Registra versión, caja en Å, semilla y exhaustividad. La exhaustividad controla el esfuerzo de búsqueda.

---

## 2 · Comparar con la pose experimental

1. Abre el complejo experimental y las poses en el mismo sistema de coordenadas.
2. Superpón el receptor si hiciera falta y revisa la orientación del ligando.
3. Examina contactos y choques. Si calculas RMSD, usa átomos pesados equivalentes y considera la simetría.

Los valores **RMSD l.b.** y **RMSD u.b.** del reporte de Vina se calculan respecto de la mejor pose predicha. Para evaluar el redocking, compara por separado con la pose experimental.

---

## Interpretar la puntuación

- Registra la puntuación que reporta Vina en kcal/mol.
- Contrasta la mejor pose por puntuación con su geometría y contactos.
- Una pose predicha apoya una hipótesis estructural. Afinidad experimental, actividad y selectividad requieren sus propios datos.

---
layout: lab
---

## Entrega · Redocking reproducible

- Comando ejecutado, versión, caja y semilla.
- Tabla de las tres primeras poses y una captura frente a la pose experimental.
- Un comentario sobre qué rasgos de la pose se recuperaron y qué limitación tuvo la comparación.

**Datos y procedimiento:** [Tutorial oficial de AutoDock Vina](https://autodock-vina.readthedocs.io/en/latest/docking_basic.html)

