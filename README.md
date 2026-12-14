# prueba_grupopre

Category Tree – Backend Developer Challenge
Requisitos
Node.js >= 20
JavaScript ES Modules
No requiere dependencias externas.
Instalación

bash
git clone <repository-url>
cd category-tree
npm install
Ejecutar tests

bash
npm test
Para ejecutar los tests con cobertura:


bash
npm run test:coverage
Fases completadas
Fase 1: Obtener rutas completas de hojas activas.
Fase 2: Buscar categorías por ID.
Fase 3: Analizar estructura y detectar anomalías.
Fase 4: Mover categorías de manera inmutable.
Decisiones técnicas
Recorridos
Se utiliza DFS iterativo mediante pilas para evitar errores de stack overflow en árboles profundos.

IDs
Se permiten IDs de tipo string o number. Los IDs duplicados se consideran anomalías.

Nombres
Los nombres deben ser strings no vacíos. Se eliminan espacios al principio y al final al construir las rutas.

Categorías activas
Una categoría solamente forma parte de una ruta activa cuando ella y todos sus ancestros tienen active === true.

Errores
Las operaciones devuelven null cuando una búsqueda no encuentra resultados y utilizan DomainError para errores de dominio.

Inmutabilidad
moveCategory genera una copia del árbol y realiza las modificaciones sobre ella. La estructura original permanece intacta.

Anomalías
analyzeTree no interrumpe el análisis ante nodos inválidos. Los registra en anomalies y continúa procesando las ramas restantes.

Complejidad
Sea:

N: cantidad de nodos.
H: profundidad máxima.
R: cantidad de rutas encontradas.

Operación	Complejidad temporal	Complejidad espacial
getActiveLeafPaths	O(N log N + R log R)	O(N × H + R)
findCategoryById	O(N × H)	O(N × H)
analyzeTree	O(N × H + R log R)	O(N × H + R)
moveCategory	O(N × H)	O(N × H)
Las complejidades contemplan la copia de los caminos y conjuntos de ancestros utilizados para detectar referencias repetidas y ciclos. En el peor caso, un árbol muy profundo puede incrementar el consumo de memoria.

Árboles profundos
Los recorridos principales utilizan estructuras iterativas en lugar de recursividad.

Esto evita depender del límite de llamadas de JavaScript.

La clonación de moveCategory también es iterativa.

Supuestos
La estructura puede ser un nodo raíz o un array de raíces.
Cada categoría tiene un ID único para las operaciones de modificación.
Una categoría sin hijos es una hoja.
Una estructura con anomalías no puede modificarse mediante moveCategory.
Una referencia compartida entre ramas se considera una anomalía.
La búsqueda por ID devuelve la primera coincidencia encontrada en DFS.
Mejoras futuras
Agregar TypeScript y tipos de dominio.
Incorporar validación mediante esquemas.
Implementar paginación para estructuras grandes.
Agregar benchmarks.
Integrar las operaciones en una API REST.