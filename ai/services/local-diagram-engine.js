const fs = require('fs').promises;
const path = require('path');

class LocalDiagramEngine {
    constructor() {
        this.diagramTypes = {
            'flowchart': 'Fluxograma',
            'uml': 'Diagrama UML',
            'network': 'Diagrama de Rede',
            'mindmap': 'Mapa Mental',
            'orgchart': 'Organograma',
            'sequence': 'Diagrama de Sequência',
            'er': 'Diagrama Entidade-Relacionamento',
            'gantt': 'Diagrama de Gantt',
            'venn': 'Diagrama de Venn',
            'pie': 'Gráfico de Pizza',
            'bar': 'Gráfico de Barras',
            'line': 'Gráfico de Linha',
            'scatter': 'Gráfico de Dispersão',
            'tree': 'Árvore de Decisão',
            'state': 'Diagrama de Estados',
            'activity': 'Diagrama de Atividades',
            'class': 'Diagrama de Classes',
            'use-case': 'Diagrama de Casos de Uso',
            'component': 'Diagrama de Componentes',
            'deployment': 'Diagrama de Implantação'
        };
        
        this.supportedFormats = ['svg', 'png', 'jpg', 'pdf'];
        this.defaultStyle = {
            backgroundColor: '#ffffff',
            primaryColor: '#2c3e50',
            secondaryColor: '#3498db',
            accentColor: '#e74c3c',
            textColor: '#2c3e50',
            borderColor: '#bdc3c7',
            fontSize: '14px',
            fontFamily: 'Arial, sans-serif'
        };
    }

    /**
     * Gera um diagrama baseado no tipo e dados fornecidos
     */
    async generateDiagram(type, data, options = {}) {
        try {
            const diagramType = type.toLowerCase();
            
            if (!this.diagramTypes[diagramType]) {
                throw new Error(`Tipo de diagrama não suportado: ${type}`);
            }

            const style = { ...this.defaultStyle, ...options.style };
            const format = options.format || 'svg';
            
            let diagramData;
            
            switch (diagramType) {
                case 'flowchart':
                    diagramData = this.generateFlowchart(data, style);
                    break;
                case 'uml':
                    diagramData = this.generateUML(data, style);
                    break;
                case 'network':
                    diagramData = this.generateNetworkDiagram(data, style);
                    break;
                case 'mindmap':
                    diagramData = this.generateMindMap(data, style);
                    break;
                case 'orgchart':
                    diagramData = this.generateOrgChart(data, style);
                    break;
                case 'sequence':
                    diagramData = this.generateSequenceDiagram(data, style);
                    break;
                case 'er':
                    diagramData = this.generateERDiagram(data, style);
                    break;
                case 'gantt':
                    diagramData = this.generateGanttChart(data, style);
                    break;
                case 'venn':
                    diagramData = this.generateVennDiagram(data, style);
                    break;
                case 'pie':
                case 'bar':
                case 'line':
                case 'scatter':
                    diagramData = this.generateChart(diagramType, data, style);
                    break;
                case 'tree':
                    diagramData = this.generateDecisionTree(data, style);
                    break;
                case 'state':
                    diagramData = this.generateStateDiagram(data, style);
                    break;
                case 'activity':
                    diagramData = this.generateActivityDiagram(data, style);
                    break;
                case 'class':
                    diagramData = this.generateClassDiagram(data, style);
                    break;
                case 'use-case':
                    diagramData = this.generateUseCaseDiagram(data, style);
                    break;
                case 'component':
                    diagramData = this.generateComponentDiagram(data, style);
                    break;
                case 'deployment':
                    diagramData = this.generateDeploymentDiagram(data, style);
                    break;
                default:
                    throw new Error(`Tipo de diagrama não implementado: ${type}`);
            }

            const result = {
                type: diagramType,
                name: this.diagramTypes[diagramType],
                data: diagramData,
                format: format,
                style: style,
                timestamp: new Date().toISOString(),
                metadata: {
                    nodes: diagramData.nodes?.length || 0,
                    edges: diagramData.edges?.length || 0,
                    complexity: this.calculateComplexity(diagramData)
                }
            };

            return result;
        } catch (error) {
            throw new Error(`Erro ao gerar diagrama: ${error.message}`);
        }
    }

    /**
     * Gera um fluxograma
     */
    generateFlowchart(data, style) {
        const nodes = [];
        const edges = [];
        
        if (data.steps && Array.isArray(data.steps)) {
            data.steps.forEach((step, index) => {
                const node = {
                    id: `step_${index}`,
                    type: step.type || 'process',
                    label: step.label || step.name,
                    x: 100 + (index * 200),
                    y: 100,
                    width: 120,
                    height: 60,
                    style: this.getNodeStyle(step.type || 'process', style)
                };
                nodes.push(node);
                
                if (index > 0) {
                    edges.push({
                        id: `edge_${index-1}_${index}`,
                        source: `step_${index-1}`,
                        target: `step_${index}`,
                        label: step.condition || '',
                        style: this.getEdgeStyle(style)
                    });
                }
            });
        }
        
        return { nodes, edges, title: data.title || 'Fluxograma' };
    }

    /**
     * Gera um diagrama UML
     */
    generateUML(data, style) {
        const nodes = [];
        const edges = [];
        
        if (data.classes && Array.isArray(data.classes)) {
            data.classes.forEach((cls, index) => {
                const node = {
                    id: `class_${index}`,
                    type: 'class',
                    label: cls.name,
                    attributes: cls.attributes || [],
                    methods: cls.methods || [],
                    x: 100 + (index * 250),
                    y: 100,
                    width: 150,
                    height: 120,
                    style: this.getNodeStyle('class', style)
                };
                nodes.push(node);
            });
            
            // Adicionar relacionamentos
            if (data.relationships) {
                data.relationships.forEach((rel, index) => {
                    edges.push({
                        id: `rel_${index}`,
                        source: rel.from,
                        target: rel.to,
                        type: rel.type || 'association',
                        label: rel.label || '',
                        style: this.getEdgeStyle(style)
                    });
                });
            }
        }
        
        return { nodes, edges, title: data.title || 'Diagrama UML' };
    }

    /**
     * Gera um diagrama de rede
     */
    generateNetworkDiagram(data, style) {
        const nodes = [];
        const edges = [];
        
        if (data.nodes && Array.isArray(data.nodes)) {
            data.nodes.forEach((node, index) => {
                const networkNode = {
                    id: node.id || `node_${index}`,
                    type: node.type || 'device',
                    label: node.label || node.name,
                    x: node.x || 100 + (index * 150),
                    y: node.y || 100 + (index % 3 * 100),
                    width: 80,
                    height: 80,
                    style: this.getNodeStyle(node.type || 'device', style)
                };
                nodes.push(networkNode);
            });
            
            if (data.connections) {
                data.connections.forEach((conn, index) => {
                    edges.push({
                        id: `conn_${index}`,
                        source: conn.from,
                        target: conn.to,
                        label: conn.label || '',
                        type: conn.type || 'connection',
                        style: this.getEdgeStyle(style)
                    });
                });
            }
        }
        
        return { nodes, edges, title: data.title || 'Diagrama de Rede' };
    }

    /**
     * Gera um mapa mental
     */
    generateMindMap(data, style) {
        const nodes = [];
        const edges = [];
        
        if (data.central && data.branches) {
            // Nó central
            const centralNode = {
                id: 'central',
                type: 'central',
                label: data.central,
                x: 400,
                y: 300,
                width: 100,
                height: 60,
                style: this.getNodeStyle('central', style)
            };
            nodes.push(centralNode);
            
            // Ramos
            data.branches.forEach((branch, branchIndex) => {
                const branchNode = {
                    id: `branch_${branchIndex}`,
                    type: 'branch',
                    label: branch.topic,
                    x: 400 + Math.cos(branchIndex * Math.PI / 3) * 200,
                    y: 300 + Math.sin(branchIndex * Math.PI / 3) * 200,
                    width: 120,
                    height: 60,
                    style: this.getNodeStyle('branch', style)
                };
                nodes.push(branchNode);
                
                edges.push({
                    id: `edge_central_${branchIndex}`,
                    source: 'central',
                    target: `branch_${branchIndex}`,
                    style: this.getEdgeStyle(style)
                });
                
                // Sub-ramos
                if (branch.subtopics) {
                    branch.subtopics.forEach((subtopic, subtopicIndex) => {
                        const subtopicNode = {
                            id: `subtopic_${branchIndex}_${subtopicIndex}`,
                            type: 'subtopic',
                            label: subtopic,
                            x: branchNode.x + Math.cos(subtopicIndex * Math.PI / 4) * 150,
                            y: branchNode.y + Math.sin(subtopicIndex * Math.PI / 4) * 150,
                            width: 100,
                            height: 40,
                            style: this.getNodeStyle('subtopic', style)
                        };
                        nodes.push(subtopicNode);
                        
                        edges.push({
                            id: `edge_branch_${branchIndex}_${subtopicIndex}`,
                            source: `branch_${branchIndex}`,
                            target: `subtopic_${branchIndex}_${subtopicIndex}`,
                            style: this.getEdgeStyle(style)
                        });
                    });
                }
            });
        }
        
        return { nodes, edges, title: data.title || 'Mapa Mental' };
    }

    /**
     * Gera um organograma
     */
    generateOrgChart(data, style) {
        const nodes = [];
        const edges = [];
        
        if (data.hierarchy) {
            this.buildOrgChartNodes(data.hierarchy, nodes, edges, 400, 50, 0, style);
        }
        
        return { nodes, edges, title: data.title || 'Organograma' };
    }

    /**
     * Constrói nós do organograma recursivamente
     */
    buildOrgChartNodes(hierarchy, nodes, edges, x, y, level, style) {
        const node = {
            id: hierarchy.id || `org_${level}`,
            type: 'employee',
            label: hierarchy.name,
            role: hierarchy.role,
            x: x,
            y: y + (level * 100),
            width: 120,
            height: 60,
            style: this.getNodeStyle('employee', style)
        };
        nodes.push(node);
        
        if (hierarchy.subordinates) {
            const spacing = 200 / (hierarchy.subordinates.length + 1);
            hierarchy.subordinates.forEach((subordinate, index) => {
                const subX = x - 100 + (index + 1) * spacing;
                this.buildOrgChartNodes(subordinate, nodes, edges, subX, y, level + 1, style);
                
                edges.push({
                    id: `org_edge_${node.id}_${subordinate.id || `org_${level + 1}_${index}`}`,
                    source: node.id,
                    target: subordinate.id || `org_${level + 1}_${index}`,
                    style: this.getEdgeStyle(style)
                });
            });
        }
    }

    /**
     * Gera um diagrama de sequência
     */
    generateSequenceDiagram(data, style) {
        const nodes = [];
        const edges = [];
        
        if (data.actors && data.interactions) {
            // Criar atores
            data.actors.forEach((actor, index) => {
                const actorNode = {
                    id: `actor_${index}`,
                    type: 'actor',
                    label: actor.name,
                    x: 100 + (index * 200),
                    y: 50,
                    width: 80,
                    height: 120,
                    style: this.getNodeStyle('actor', style)
                };
                nodes.push(actorNode);
            });
            
            // Criar interações
            data.interactions.forEach((interaction, index) => {
                edges.push({
                    id: `interaction_${index}`,
                    source: interaction.from,
                    target: interaction.to,
                    label: interaction.message,
                    type: interaction.type || 'message',
                    y: 200 + (index * 50),
                    style: this.getEdgeStyle(style)
                });
            });
        }
        
        return { nodes, edges, title: data.title || 'Diagrama de Sequência' };
    }

    /**
     * Gera um diagrama ER
     */
    generateERDiagram(data, style) {
        const nodes = [];
        const edges = [];
        
        if (data.entities) {
            data.entities.forEach((entity, index) => {
                const entityNode = {
                    id: `entity_${index}`,
                    type: 'entity',
                    label: entity.name,
                    attributes: entity.attributes || [],
                    x: 100 + (index * 250),
                    y: 100,
                    width: 150,
                    height: 100,
                    style: this.getNodeStyle('entity', style)
                };
                nodes.push(entityNode);
            });
            
            if (data.relationships) {
                data.relationships.forEach((rel, index) => {
                    edges.push({
                        id: `rel_${index}`,
                        source: rel.from,
                        target: rel.to,
                        label: rel.label || '',
                        type: rel.type || 'relationship',
                        style: this.getEdgeStyle(style)
                    });
                });
            }
        }
        
        return { nodes, edges, title: data.title || 'Diagrama ER' };
    }

    /**
     * Gera um gráfico de Gantt
     */
    generateGanttChart(data, style) {
        const nodes = [];
        const edges = [];
        
        if (data.tasks) {
            data.tasks.forEach((task, index) => {
                const taskNode = {
                    id: `task_${index}`,
                    type: 'task',
                    label: task.name,
                    start: task.start,
                    duration: task.duration,
                    x: 200,
                    y: 100 + (index * 60),
                    width: task.duration * 20,
                    height: 40,
                    style: this.getNodeStyle('task', style)
                };
                nodes.push(taskNode);
                
                if (task.dependencies) {
                    task.dependencies.forEach((dep, depIndex) => {
                        edges.push({
                            id: `dep_${index}_${depIndex}`,
                            source: dep,
                            target: `task_${index}`,
                            type: 'dependency',
                            style: this.getEdgeStyle(style)
                        });
                    });
                }
            });
        }
        
        return { nodes, edges, title: data.title || 'Gráfico de Gantt' };
    }

    /**
     * Gera um diagrama de Venn
     */
    generateVennDiagram(data, style) {
        const nodes = [];
        const edges = [];
        
        if (data.sets) {
            data.sets.forEach((set, index) => {
                const angle = (index * 2 * Math.PI) / data.sets.length;
                const radius = 150;
                const centerX = 400;
                const centerY = 300;
                
                const setNode = {
                    id: `set_${index}`,
                    type: 'set',
                    label: set.name,
                    x: centerX + Math.cos(angle) * radius,
                    y: centerY + Math.sin(angle) * radius,
                    radius: 100,
                    elements: set.elements || [],
                    style: this.getNodeStyle('set', style)
                };
                nodes.push(setNode);
            });
        }
        
        return { nodes, edges, title: data.title || 'Diagrama de Venn' };
    }

    /**
     * Gera gráficos (pizza, barras, linha, dispersão)
     */
    generateChart(type, data, style) {
        const chartData = {
            type: type,
            data: data.values || [],
            labels: data.labels || [],
            title: data.title || `Gráfico ${type}`,
            style: style
        };
        
        return chartData;
    }

    /**
     * Gera uma árvore de decisão
     */
    generateDecisionTree(data, style) {
        const nodes = [];
        const edges = [];
        
        if (data.root) {
            this.buildDecisionTreeNodes(data.root, nodes, edges, 400, 50, 0, style);
        }
        
        return { nodes, edges, title: data.title || 'Árvore de Decisão' };
    }

    /**
     * Constrói nós da árvore de decisão recursivamente
     */
    buildDecisionTreeNodes(node, nodes, edges, x, y, level, style) {
        const treeNode = {
            id: node.id || `node_${level}`,
            type: node.type || 'decision',
            label: node.label,
            x: x,
            y: y + (level * 120),
            width: 120,
            height: 60,
            style: this.getNodeStyle(node.type || 'decision', style)
        };
        nodes.push(treeNode);
        
        if (node.children) {
            const spacing = 200 / (node.children.length + 1);
            node.children.forEach((child, index) => {
                const childX = x - 100 + (index + 1) * spacing;
                this.buildDecisionTreeNodes(child, nodes, edges, childX, y, level + 1, style);
                
                edges.push({
                    id: `tree_edge_${treeNode.id}_${child.id || `node_${level + 1}_${index}`}`,
                    source: treeNode.id,
                    target: child.id || `node_${level + 1}_${index}`,
                    label: child.condition || '',
                    style: this.getEdgeStyle(style)
                });
            });
        }
    }

    /**
     * Gera um diagrama de estados
     */
    generateStateDiagram(data, style) {
        const nodes = [];
        const edges = [];
        
        if (data.states) {
            data.states.forEach((state, index) => {
                const stateNode = {
                    id: `state_${index}`,
                    type: 'state',
                    label: state.name,
                    x: 100 + (index * 200),
                    y: 100,
                    width: 120,
                    height: 80,
                    style: this.getNodeStyle('state', style)
                };
                nodes.push(stateNode);
            });
            
            if (data.transitions) {
                data.transitions.forEach((transition, index) => {
                    edges.push({
                        id: `transition_${index}`,
                        source: transition.from,
                        target: transition.to,
                        label: transition.event || '',
                        style: this.getEdgeStyle(style)
                    });
                });
            }
        }
        
        return { nodes, edges, title: data.title || 'Diagrama de Estados' };
    }

    /**
     * Gera um diagrama de atividades
     */
    generateActivityDiagram(data, style) {
        return this.generateFlowchart(data, style); // Similar ao fluxograma
    }

    /**
     * Gera um diagrama de classes
     */
    generateClassDiagram(data, style) {
        return this.generateUML(data, style); // Similar ao UML
    }

    /**
     * Gera um diagrama de casos de uso
     */
    generateUseCaseDiagram(data, style) {
        const nodes = [];
        const edges = [];
        
        if (data.actors && data.useCases) {
            // Criar atores
            data.actors.forEach((actor, index) => {
                const actorNode = {
                    id: `actor_${index}`,
                    type: 'actor',
                    label: actor.name,
                    x: 50,
                    y: 100 + (index * 100),
                    width: 60,
                    height: 100,
                    style: this.getNodeStyle('actor', style)
                };
                nodes.push(actorNode);
            });
            
            // Criar casos de uso
            data.useCases.forEach((useCase, index) => {
                const useCaseNode = {
                    id: `usecase_${index}`,
                    type: 'usecase',
                    label: useCase.name,
                    x: 200,
                    y: 100 + (index * 80),
                    width: 120,
                    height: 60,
                    style: this.getNodeStyle('usecase', style)
                };
                nodes.push(useCaseNode);
            });
            
            // Criar relacionamentos
            if (data.relationships) {
                data.relationships.forEach((rel, index) => {
                    edges.push({
                        id: `rel_${index}`,
                        source: rel.from,
                        target: rel.to,
                        type: rel.type || 'association',
                        style: this.getEdgeStyle(style)
                    });
                });
            }
        }
        
        return { nodes, edges, title: data.title || 'Diagrama de Casos de Uso' };
    }

    /**
     * Gera um diagrama de componentes
     */
    generateComponentDiagram(data, style) {
        const nodes = [];
        const edges = [];
        
        if (data.components) {
            data.components.forEach((component, index) => {
                const componentNode = {
                    id: `component_${index}`,
                    type: 'component',
                    label: component.name,
                    interfaces: component.interfaces || [],
                    x: 100 + (index * 200),
                    y: 100,
                    width: 150,
                    height: 100,
                    style: this.getNodeStyle('component', style)
                };
                nodes.push(componentNode);
            });
            
            if (data.dependencies) {
                data.dependencies.forEach((dep, index) => {
                    edges.push({
                        id: `dep_${index}`,
                        source: dep.from,
                        target: dep.to,
                        type: 'dependency',
                        style: this.getEdgeStyle(style)
                    });
                });
            }
        }
        
        return { nodes, edges, title: data.title || 'Diagrama de Componentes' };
    }

    /**
     * Gera um diagrama de implantação
     */
    generateDeploymentDiagram(data, style) {
        const nodes = [];
        const edges = [];
        
        if (data.nodes && data.artifacts) {
            // Criar nós de implantação
            data.nodes.forEach((node, index) => {
                const deploymentNode = {
                    id: `deployment_${index}`,
                    type: 'deployment',
                    label: node.name,
                    x: 100 + (index * 200),
                    y: 100,
                    width: 120,
                    height: 80,
                    style: this.getNodeStyle('deployment', style)
                };
                nodes.push(deploymentNode);
            });
            
            // Criar artefatos
            data.artifacts.forEach((artifact, index) => {
                const artifactNode = {
                    id: `artifact_${index}`,
                    type: 'artifact',
                    label: artifact.name,
                    x: 100 + (index * 150),
                    y: 250,
                    width: 100,
                    height: 60,
                    style: this.getNodeStyle('artifact', style)
                };
                nodes.push(artifactNode);
            });
            
            // Criar conexões
            if (data.connections) {
                data.connections.forEach((conn, index) => {
                    edges.push({
                        id: `conn_${index}`,
                        source: conn.from,
                        target: conn.to,
                        type: 'connection',
                        style: this.getEdgeStyle(style)
                    });
                });
            }
        }
        
        return { nodes, edges, title: data.title || 'Diagrama de Implantação' };
    }

    /**
     * Obtém o estilo de um nó baseado no tipo
     */
    getNodeStyle(type, baseStyle) {
        const typeStyles = {
            'process': { fill: baseStyle.primaryColor, stroke: baseStyle.borderColor },
            'decision': { fill: '#f39c12', stroke: baseStyle.borderColor },
            'start': { fill: '#27ae60', stroke: baseStyle.borderColor },
            'end': { fill: '#e74c3c', stroke: baseStyle.borderColor },
            'class': { fill: '#3498db', stroke: baseStyle.borderColor },
            'device': { fill: '#9b59b6', stroke: baseStyle.borderColor },
            'central': { fill: baseStyle.accentColor, stroke: baseStyle.borderColor },
            'branch': { fill: baseStyle.secondaryColor, stroke: baseStyle.borderColor },
            'subtopic': { fill: '#95a5a6', stroke: baseStyle.borderColor },
            'employee': { fill: '#1abc9c', stroke: baseStyle.borderColor },
            'actor': { fill: '#e67e22', stroke: baseStyle.borderColor },
            'entity': { fill: '#34495e', stroke: baseStyle.borderColor },
            'task': { fill: '#f1c40f', stroke: baseStyle.borderColor },
            'set': { fill: 'rgba(52, 152, 219, 0.3)', stroke: baseStyle.borderColor },
            'state': { fill: '#8e44ad', stroke: baseStyle.borderColor },
            'usecase': { fill: '#16a085', stroke: baseStyle.borderColor },
            'component': { fill: '#d35400', stroke: baseStyle.borderColor },
            'deployment': { fill: '#c0392b', stroke: baseStyle.borderColor },
            'artifact': { fill: '#7f8c8d', stroke: baseStyle.borderColor }
        };
        
        return {
            ...baseStyle,
            ...typeStyles[type] || typeStyles['process']
        };
    }

    /**
     * Obtém o estilo de uma aresta
     */
    getEdgeStyle(baseStyle) {
        return {
            stroke: baseStyle.primaryColor,
            strokeWidth: 2,
            fill: 'none'
        };
    }

    /**
     * Calcula a complexidade do diagrama
     */
    calculateComplexity(diagramData) {
        const nodes = diagramData.nodes?.length || 0;
        const edges = diagramData.edges?.length || 0;
        
        if (nodes <= 5 && edges <= 5) return 'Baixa';
        if (nodes <= 15 && edges <= 20) return 'Média';
        return 'Alta';
    }

    /**
     * Salva o diagrama em um arquivo
     */
    async saveDiagram(diagram, filePath) {
        try {
            const diagramJson = JSON.stringify(diagram, null, 2);
            await fs.writeFile(filePath, diagramJson);
            return { success: true, filePath };
        } catch (error) {
            throw new Error(`Erro ao salvar diagrama: ${error.message}`);
        }
    }

    /**
     * Carrega um diagrama de um arquivo
     */
    async loadDiagram(filePath) {
        try {
            const diagramJson = await fs.readFile(filePath, 'utf8');
            return JSON.parse(diagramJson);
        } catch (error) {
            throw new Error(`Erro ao carregar diagrama: ${error.message}`);
        }
    }

    /**
     * Lista todos os tipos de diagrama suportados
     */
    getSupportedTypes() {
        return this.diagramTypes;
    }

    /**
     * Valida os dados de entrada para um tipo de diagrama
     */
    validateData(type, data) {
        const validations = {
            'flowchart': () => data.steps && Array.isArray(data.steps),
            'uml': () => data.classes && Array.isArray(data.classes),
            'network': () => data.nodes && Array.isArray(data.nodes),
            'mindmap': () => data.central && data.branches,
            'orgchart': () => data.hierarchy,
            'sequence': () => data.actors && data.interactions,
            'er': () => data.entities && Array.isArray(data.entities),
            'gantt': () => data.tasks && Array.isArray(data.tasks),
            'venn': () => data.sets && Array.isArray(data.sets),
            'pie': () => data.values && Array.isArray(data.values),
            'bar': () => data.values && Array.isArray(data.values),
            'line': () => data.values && Array.isArray(data.values),
            'scatter': () => data.values && Array.isArray(data.values),
            'tree': () => data.root,
            'state': () => data.states && Array.isArray(data.states),
            'activity': () => data.steps && Array.isArray(data.steps),
            'class': () => data.classes && Array.isArray(data.classes),
            'use-case': () => data.actors && data.useCases,
            'component': () => data.components && Array.isArray(data.components),
            'deployment': () => data.nodes && data.artifacts
        };
        
        const validation = validations[type];
        return validation ? validation() : false;
    }

    /**
     * Gera um exemplo de dados para um tipo de diagrama
     */
    generateExampleData(type) {
        const examples = {
            'flowchart': {
                title: 'Processo de Login',
                steps: [
                    { type: 'start', label: 'Início' },
                    { type: 'process', label: 'Inserir credenciais' },
                    { type: 'decision', label: 'Credenciais válidas?' },
                    { type: 'process', label: 'Acessar sistema' },
                    { type: 'end', label: 'Fim' }
                ]
            },
            'uml': {
                title: 'Sistema de Usuários',
                classes: [
                    {
                        name: 'User',
                        attributes: ['id: int', 'name: string', 'email: string'],
                        methods: ['create()', 'update()', 'delete()']
                    },
                    {
                        name: 'Profile',
                        attributes: ['userId: int', 'bio: string', 'avatar: string'],
                        methods: ['getProfile()', 'updateProfile()']
                    }
                ],
                relationships: [
                    { from: 'User', to: 'Profile', type: 'has-one' }
                ]
            },
            'mindmap': {
                title: 'Inteligência Artificial',
                central: 'IA',
                branches: [
                    {
                        topic: 'Machine Learning',
                        subtopics: ['Supervisionado', 'Não Supervisionado', 'Reforço']
                    },
                    {
                        topic: 'Deep Learning',
                        subtopics: ['Redes Neurais', 'CNN', 'RNN']
                    },
                    {
                        topic: 'NLP',
                        subtopics: ['Processamento', 'Geração', 'Tradução']
                    }
                ]
            }
        };
        
        return examples[type] || null;
    }
}

module.exports = LocalDiagramEngine; 