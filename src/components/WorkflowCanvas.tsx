import { useState, useCallback, useRef, useEffect } from "react";
import type { Node, Edge, WorkflowState } from "../types/workflow";
import WorkflowNode from "./WorkflowNode";
import WorkflowEdge from "./WorkflowEdge";

const DEFAULT_NODE_WIDTH = 120;
const DEFAULT_NODE_HEIGHT = 60;

function WorkflowCanvas() {
  const [state, setState] = useState<WorkflowState>({
    nodes: [],
    edges: [],
    selectedNodeId: null,
    connectingFrom: null,
  });

  const svgRef = useRef<SVGSVGElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [draggedNodeId, setDraggedNodeId] = useState<string | null>(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  // 노드 추가 함수
  const addNode = useCallback((x: number, y: number) => {
    const newNode: Node = {
      id: `node-${Date.now()}`,
      x: x - DEFAULT_NODE_WIDTH / 2,
      y: y - DEFAULT_NODE_HEIGHT / 2,
      width: DEFAULT_NODE_WIDTH,
      height: DEFAULT_NODE_HEIGHT,
      label: "새 노드",
      type: "process",
    };

    setState((prev) => ({
      ...prev,
      nodes: [...prev.nodes, newNode],
    }));
  }, []);

  // 노드 삭제 함수
  const deleteNode = useCallback((nodeId: string) => {
    setState((prev) => ({
      ...prev,
      nodes: prev.nodes.filter((n) => n.id !== nodeId),
      edges: prev.edges.filter(
        (e) => e.sourceId !== nodeId && e.targetId !== nodeId
      ),
      selectedNodeId:
        prev.selectedNodeId === nodeId ? null : prev.selectedNodeId,
    }));
  }, []);

  // 노드 선택 함수
  const selectNode = useCallback((nodeId: string | null) => {
    setState((prev) => ({
      ...prev,
      selectedNodeId: nodeId,
    }));
  }, []);

  // 노드 위치 업데이트 함수
  const updateNodePosition = useCallback(
    (nodeId: string, x: number, y: number) => {
      setState((prev) => ({
        ...prev,
        nodes: prev.nodes.map((node) =>
          node.id === nodeId ? { ...node, x, y } : node
        ),
      }));
    },
    []
  );

  // 연결 시작 함수
  const startConnecting = useCallback((nodeId: string) => {
    setState((prev) => ({
      ...prev,
      connectingFrom: nodeId,
    }));
  }, []);

  // 연결 완료 함수
  const completeConnection = useCallback((targetId: string) => {
    setState((prev) => {
      if (!prev.connectingFrom || prev.connectingFrom === targetId) {
        return { ...prev, connectingFrom: null };
      }

      // 이미 연결되어 있는지 확인
      const alreadyConnected = prev.edges.some(
        (e) => e.sourceId === prev.connectingFrom && e.targetId === targetId
      );

      if (alreadyConnected) {
        return { ...prev, connectingFrom: null };
      }

      const newEdge: Edge = {
        id: `edge-${Date.now()}`,
        sourceId: prev.connectingFrom,
        targetId: targetId,
      };

      return {
        ...prev,
        edges: [...prev.edges, newEdge],
        connectingFrom: null,
      };
    });
  }, []);

  // 연결 취소 함수
  const cancelConnection = useCallback(() => {
    setState((prev) => ({
      ...prev,
      connectingFrom: null,
    }));
  }, []);

  // SVG 클릭 핸들러 (빈 공간 클릭 시 노드 추가)
  const handleSvgClick = useCallback(
    (e: React.MouseEvent<SVGSVGElement>) => {
      const target = e.target as SVGElement;

      // currentTarget은 이벤트가 등록된 SVG 요소
      // target은 실제 클릭된 요소
      // 그리드 배경을 클릭했거나, SVG 요소 자체를 클릭한 경우에만 노드 추가
      if (
        e.currentTarget === e.target ||
        (target instanceof SVGRectElement && target.id === "grid-background")
      ) {
        const rect = svgRef.current?.getBoundingClientRect();
        if (!rect) return;

        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        addNode(x, y);
        selectNode(null);
        cancelConnection();
      }
    },
    [addNode, selectNode, cancelConnection]
  );

  // 마우스 다운 핸들러 (노드 드래그 시작)
  const handleMouseDown = useCallback(
    (e: React.MouseEvent, nodeId: string) => {
      if (e.button !== 0) return; // 왼쪽 버튼만
      if (!svgRef.current) return;

      const node = state.nodes.find((n) => n.id === nodeId);
      if (!node) return;

      const rect = svgRef.current.getBoundingClientRect();
      const svgX = e.clientX - rect.left;
      const svgY = e.clientY - rect.top;

      setIsDragging(true);
      setDragStart({
        x: svgX - node.x,
        y: svgY - node.y,
      });
      setDraggedNodeId(nodeId);
      selectNode(nodeId);
    },
    [state.nodes, selectNode]
  );

  // 마우스 이동 핸들러 (노드 드래그 중)
  const handleMouseMove = useCallback(
    (e: React.MouseEvent<SVGSVGElement>) => {
      if (svgRef.current) {
        const rect = svgRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        setMousePosition({ x, y });

        if (isDragging && draggedNodeId) {
          updateNodePosition(draggedNodeId, x - dragStart.x, y - dragStart.y);
        }
      }
    },
    [isDragging, draggedNodeId, dragStart, updateNodePosition]
  );

  // Delete 키 핸들러
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Delete" || e.key === "Backspace") {
        if (state.selectedNodeId) {
          deleteNode(state.selectedNodeId);
        }
      }
      if (e.key === "Escape") {
        cancelConnection();
        selectNode(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [state.selectedNodeId, deleteNode, cancelConnection, selectNode]);

  // 마우스 업 핸들러 (노드 드래그 종료)
  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
    setDraggedNodeId(null);
  }, []);

  return (
    <div style={{ width: "100vw", height: "100vh", position: "relative" }}>
      <svg
        ref={svgRef}
        width="100%"
        height="100%"
        style={{
          background: "#f5f5f5",
          cursor: state.connectingFrom ? "crosshair" : "default",
        }}
        onClick={handleSvgClick}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        {/* 그리드 배경 */}
        <defs>
          <pattern
            id="grid"
            width="20"
            height="20"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 20 0 L 0 0 0 20"
              fill="none"
              stroke="#e0e0e0"
              strokeWidth="1"
            />
          </pattern>
        </defs>
        <rect
          id="grid-background"
          width="100%"
          height="100%"
          fill="url(#grid)"
        />

        {/* 엣지(연결선) 렌더링 */}
        {state.edges.map((edge) => {
          const sourceNode = state.nodes.find((n) => n.id === edge.sourceId);
          const targetNode = state.nodes.find((n) => n.id === edge.targetId);

          if (!sourceNode || !targetNode) return null;

          return (
            <WorkflowEdge
              key={edge.id}
              source={sourceNode}
              target={targetNode}
            />
          );
        })}

        {/* 연결 중인 경우 임시 연결선 표시 */}
        {state.connectingFrom &&
          (() => {
            const sourceNode = state.nodes.find(
              (n) => n.id === state.connectingFrom
            );
            if (!sourceNode) return null;

            const sourceX = sourceNode.x + sourceNode.width / 2;
            const sourceY = sourceNode.y + sourceNode.height;
            const targetX = mousePosition.x;
            const targetY = mousePosition.y;

            const controlPointOffset = Math.abs(targetY - sourceY) * 0.5;
            const controlPoint1Y = sourceY + controlPointOffset;
            const controlPoint2Y = targetY - controlPointOffset;

            const pathData = `M ${sourceX} ${sourceY} 
                            C ${sourceX} ${controlPoint1Y}, 
                              ${targetX} ${controlPoint2Y}, 
                              ${targetX} ${targetY}`;

            return (
              <path
                d={pathData}
                fill="none"
                stroke="#2196f3"
                strokeWidth="2"
                strokeDasharray="5,5"
                opacity="0.6"
              />
            );
          })()}

        {/* 노드 렌더링 */}
        {state.nodes.map((node) => (
          <WorkflowNode
            key={node.id}
            node={node}
            isSelected={state.selectedNodeId === node.id}
            isConnecting={state.connectingFrom === node.id}
            isConnectingMode={state.connectingFrom !== null}
            onMouseDown={(e) => handleMouseDown(e, node.id)}
            onStartConnecting={() => startConnecting(node.id)}
            onCompleteConnection={() => completeConnection(node.id)}
          />
        ))}
      </svg>

      {/* 툴바 */}
      <div
        style={{
          position: "absolute",
          top: "20px",
          left: "20px",
          background: "white",
          padding: "10px",
          borderRadius: "8px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
        }}
      >
        <div
          style={{ marginBottom: "10px", fontSize: "14px", fontWeight: "bold" }}
        >
          워크플로우 스튜디오
        </div>
        <div style={{ fontSize: "12px", color: "#666" }}>
          • 빈 공간 클릭: 노드 추가
          <br />
          • 노드 드래그: 이동
          <br />
          • 노드 하단 포인트 클릭: 연결 시작
          <br />
          • 다른 노드 상단 포인트 클릭: 연결 완료
          <br />
          • Delete/Backspace: 선택 노드 삭제
          <br />• ESC: 연결 취소
        </div>
      </div>
    </div>
  );
}

export default WorkflowCanvas;
