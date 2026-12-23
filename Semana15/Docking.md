## 1. Instalar entorno en Linux

Puedes usar `conda`:

```bash
conda create -n docking -c conda-forge \
  python=3.11 vina meeko openbabel rdkit pdbfixer molscrub -y

conda activate docking
```

`Meeko` tiene los comandos `mk_prepare_receptor.py`, `mk_prepare_ligand.py` y `mk_export.py` para preparar entradas y convertir resultados de Vina. ([Meeko][2])

---

## 2. Estructura de carpetas

```bash
mkdir -p docking/{protein,ligand,prepared,results,visual}
cd docking
```

---

## 3. Preparar la proteína

Entrada típica: una proteína en `.pdb`, por ejemplo descargada de PDB o generada por AlphaFold.

```bash
cp mi_proteina.pdb protein/receptor_raw.pdb
```

Primero conviene limpiar la proteína: quitar ligandos viejos, agua innecesaria, cadenas no usadas, resolver residuos faltantes si aplica y agregar hidrógenos. PDBFixer puede agregar átomos pesados faltantes, hidrógenos, loops, convertir residuos no estándar y eliminar heterógenos no deseados. ([GitHub][3])

Crea un script:

```bash
nano fix_protein.py
```

Pega:

```python
from pdbfixer import PDBFixer
from openmm.app import PDBFile

input_pdb = "protein/receptor_raw.pdb"
output_pdb = "prepared/receptor_fixed.pdb"

fixer = PDBFixer(filename=input_pdb)

# Detectar residuos/átomos faltantes
fixer.findMissingResidues()
fixer.findNonstandardResidues()
fixer.replaceNonstandardResidues()
fixer.findMissingAtoms()
fixer.addMissingAtoms()

# Quitar heterógenos: False elimina agua también
fixer.removeHeterogens(False)

# Agregar hidrógenos a pH fisiológico aproximado
fixer.addMissingHydrogens(pH=7.4)

with open(output_pdb, "w") as f:
    PDBFile.writeFile(fixer.topology, fixer.positions, f)

print(f"Proteína preparada: {output_pdb}")
```

Ejecuta:

```bash
python3 fix_protein.py
```

Ahora conviertes la proteína a **PDBQT**:

```bash
mk_prepare_receptor.py \
  -i prepared/receptor_fixed.pdb \
  -o prepared/receptor \
  -p
```

Esto genera:

```bash
prepared/receptor.pdbqt
```

En Vina, el receptor necesita cargas parciales e hidrógenos polares en PDBQT; el tutorial oficial usa `mk_prepare_receptor.py` para generar ese archivo. ([AutoDock Vina][4])

---

## 4. Preparar el ligando

Lo ideal es partir de un ligando en **SDF** o **SMILES**, no de PDB. El propio tutorial de Vina advierte que PDB no es ideal para moléculas pequeñas porque no conserva bien conectividad/enlaces. ([AutoDock Vina][4])

### Opción A: tienes un SDF

```bash
cp molecula.sdf ligand/ligand.sdf
```

Preparar a PDBQT:

```bash
mk_prepare_ligand.py \
  -i ligand/ligand.sdf \
  -o prepared/ligand.pdbqt
```

### Opción B: tienes un SMILES

Crea archivo:

```bash
nano ligand/ligand.smi
```

Ejemplo:

```text
CC(=O)OC1=CC=CC=C1C(=O)O aspirina
```

Genera 3D/protonación aproximada:

```bash
scrub.py ligand/ligand.smi -o ligand/ligand_scrubbed.sdf
```

Luego:

```bash
mk_prepare_ligand.py \
  -i ligand/ligand_scrubbed.sdf \
  -o prepared/ligand.pdbqt
```

Molscrub puede generar coordenadas 3D, enumerar tautómeros y hacer ajustes relacionados con pH para moléculas pequeñas. ([GitHub][5])

---

## 5. Definir la caja de docking

Necesitas saber dónde está el sitio activo. Hay tres escenarios:

### Caso 1: tienes un ligando cristalográfico

Puedes abrir la proteína en PyMOL/ChimeraX y calcular el centro del ligando original. Luego usas esas coordenadas como centro de caja.

### Caso 2: sabes los residuos del sitio activo

Calculas una caja alrededor de esos residuos.

### Caso 3: no sabes el sitio activo

Puedes hacer docking ciego, pero es menos preciso. Usa una caja grande que cubra la proteína o usa herramientas de predicción de bolsillos como P2Rank, fpocket o CASTp.

Ejemplo de archivo de configuración:

```bash
nano prepared/config.txt
```

Contenido de ejemplo:

```text
receptor = prepared/receptor.pdbqt
ligand = prepared/ligand.pdbqt

center_x = 10.5
center_y = 24.0
center_z = -6.2

size_x = 22
size_y = 22
size_z = 22

exhaustiveness = 32
num_modes = 10
energy_range = 4
```

Vina puede usar un archivo de configuración con centro y tamaño de caja en Ångstroms; el tutorial oficial muestra este patrón con `center_x`, `center_y`, `center_z`, `size_x`, `size_y` y `size_z`. ([AutoDock Vina][4])

---

## 6. Correr docking

```bash
vina \
  --config prepared/config.txt \
  --out results/ligand_vina_out.pdbqt \
  --log results/vina.log
```

También puedes correrlo directamente:

```bash
vina \
  --receptor prepared/receptor.pdbqt \
  --ligand prepared/ligand.pdbqt \
  --center_x 10.5 --center_y 24.0 --center_z -6.2 \
  --size_x 22 --size_y 22 --size_z 22 \
  --exhaustiveness 32 \
  --num_modes 10 \
  --out results/ligand_vina_out.pdbqt \
  --log results/vina.log
```

El parámetro `exhaustiveness` aumenta el esfuerzo de búsqueda; Vina usa `8` por defecto, pero en ejemplos complejos se recomienda subirlo, por ejemplo a `32`, para obtener resultados más consistentes. ([AutoDock Vina][4])

---

## 7. Convertir resultados para visualizar

Mejor usa `mk_export.py` para pasar de PDBQT a SDF:

```bash
mk_export.py \
  results/ligand_vina_out.pdbqt \
  -s results/ligand_vina_out.sdf
```

El tutorial de Vina recomienda Meeko para exportar resultados a SDF porque conserva mejor órdenes de enlace y cargas formales que intentar reconstruirlos desde PDBQT con Open Babel. ([AutoDock Vina][4])

Luego abre en PyMOL:

```bash
pymol prepared/receptor_fixed.pdb results/ligand_vina_out.sdf
```

O en ChimeraX:

```bash
chimerax prepared/receptor_fixed.pdb results/ligand_vina_out.sdf
```

---

## 8. Interpretación básica

En `results/vina.log` verás algo así:

```text
mode | affinity | dist from best mode
     | kcal/mol | rmsd l.b. | rmsd u.b.
1       -8.7        0.000      0.000
2       -8.1        1.234      2.100
3       -7.5        3.010      5.430
```

La columna **affinity** es una estimación en kcal/mol. Más negativo suele sugerir mejor afinidad relativa, pero **no debe interpretarse como prueba experimental de unión**. Úsalo para comparar poses o priorizar ligandos, no como conclusión definitiva.

---

## Flujo recomendado
Para empezar, usaría este esquema:

```text
Proteína PDB / AlphaFold
        ↓
PDBFixer: limpiar, completar, protonar
        ↓
Meeko: receptor.pdbqt
        ↓
Ligando SDF / SMILES
        ↓
Molscrub / RDKit / Open Babel: 3D, protonación, conformero
        ↓
Meeko: ligand.pdbqt
        ↓
AutoDock Vina
        ↓
Meeko export: SDF
        ↓
PyMOL / ChimeraX: visualización
        ↓
Análisis de interacciones: PLIP / Arpeggio / PyMOL
```

[1]: https://github.com/ccsb-scripps/AutoDock-Vina "GitHub - ccsb-scripps/AutoDock-Vina: AutoDock Vina · GitHub"
[2]: https://meeko.readthedocs.io/?utm_source=chatgpt.com "Meeko: interface for AutoDock — meeko documentation"
[3]: https://github.com/openmm/pdbfixer "GitHub - openmm/pdbfixer: PDBFixer fixes problems in PDB files · GitHub"
[4]: https://autodock-vina.readthedocs.io/en/latest/docking_basic.html "Basic docking — Autodock Vina 1.2.0 documentation"
[5]: https://github.com/forlilab/molscrub?utm_source=chatgpt.com "forlilab/molscrub: Enumerate conformational, protomeric, ..."
