// 워크플로우 노드(박스) 타입
export interface Node {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  label: string;
  type?: 'start' | 'process' | 'decision' | 'end';
}

// 워크플로우 엣지(연결선) 타입
export interface Edge {
  id: string;
  sourceId: string; // 시작 노드 ID
  targetId: string; // 끝 노드 ID
}

// 워크플로우 전체 상태
export interface WorkflowState {
  nodes: Node[];
  edges: Edge[];
  selectedNodeId: string | null;
  connectingFrom: string | null; // 연결 시작 노드 ID
}

