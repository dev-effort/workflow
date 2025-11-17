import { useRef, useState, useEffect, useCallback } from "react";
import Node, { type Node as NodeType } from "./Node";
import Edge, { type Edge as EdgeType } from "./Edge";

type Port = "top" | "bottom" | "left" | "right";

const Canvas = () => {
  const svgRef = useRef<SVGSVGElement>(null);

  const [nodes, setNodes] = useState<NodeType[]>([]);
  const [edges, setEdges] = useState<EdgeType[]>([]);

  const [draggingNodeId, setDraggingNodeId] = useState<string | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  // 연결 관련 상태
  const [connectingFrom, setConnectingFrom] = useState<{
    nodeId: string;
    port: Port;
  } | null>(null);
  const [tempMousePos, setTempMousePos] = useState({ x: 0, y: 0 });

  // 선택된 엣지 상태
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);

  // 선택된 노드 상태
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  const getMousePosition = (evt: React.MouseEvent | MouseEvent) => {
    const CTM = svgRef.current?.getScreenCTM();
    if (!CTM) return { x: 0, y: 0 };

    return {
      x: (evt.clientX - CTM.e) / CTM.a,
      y: (evt.clientY - CTM.f) / CTM.d,
    };
  };

  const addNode = (node: NodeType) => {
    setNodes([...nodes, node]);
  };

  const handleAddNode = (e: React.MouseEvent<SVGSVGElement>) => {
    const target = e.target as SVGElement;
    if (!svgRef.current) return;

    // 빈 공간 클릭 시
    if (target.id === "grid-background") {
      // 선택 해제
      setSelectedEdgeId(null);
      setSelectedNodeId(null);

      // 드래그 중이거나 노드/엣지가 선택되어 있으면 노드 생성하지 않음
      if (draggingNodeId || selectedNodeId || selectedEdgeId) {
        return;
      }

      // 선택된 것이 없고 드래그 중이 아니면 노드 추가
      const { x, y } = getMousePosition(e);
      addNode({ id: `node-${Date.now()}`, x, y });
      return;
    }
  };

  const handleNodeMouseDown = (e: React.MouseEvent<SVGElement>, id: string) => {
    e.stopPropagation();
    const node = nodes.find((n) => n.id === id);
    if (!node) return;

    // 노드 선택
    setSelectedNodeId(id);
    setSelectedEdgeId(null);

    const mousePosition = getMousePosition(e);

    setOffset({
      x: mousePosition.x - node.x,
      y: mousePosition.y - node.y,
    });
    setDraggingNodeId(id);
  };

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const mousePos = getMousePosition(e);
    setTempMousePos(mousePos);

    if (!draggingNodeId) return;

    setNodes((prevNodes) =>
      prevNodes.map((node) => {
        if (node.id === draggingNodeId) {
          return {
            ...node,
            x: mousePos.x - offset.x,
            y: mousePos.y - offset.y,
          };
        }
        return node;
      })
    );
  };

  const handleMouseUp = () => {
    setDraggingNodeId(null);
  };

  // 연결 시작
  const handleStartConnecting = (nodeId: string, port: Port) => {
    setConnectingFrom({ nodeId, port });
  };

  // 연결 완료
  const handleCompleteConnection = (targetNodeId: string, targetPort: Port) => {
    if (!connectingFrom) return;
    if (connectingFrom.nodeId === targetNodeId) {
      // 같은 노드끼리 연결 불가
      setConnectingFrom(null);
      return;
    }

    // 이미 연결되어 있는지 확인
    const alreadyConnected = edges.some(
      (edge) =>
        edge.sourceId === connectingFrom.nodeId &&
        edge.targetId === targetNodeId &&
        edge.sourcePort === connectingFrom.port &&
        edge.targetPort === targetPort
    );

    if (alreadyConnected) {
      setConnectingFrom(null);
      return;
    }

    // 새 엣지 생성
    const newEdge: EdgeType = {
      id: `edge-${Date.now()}`,
      sourceId: connectingFrom.nodeId,
      targetId: targetNodeId,
      sourcePort: connectingFrom.port,
      targetPort: targetPort,
    };

    setEdges([...edges, newEdge]);
    setConnectingFrom(null);
  };

  // 엣지 삭제
  const deleteEdge = useCallback((edgeId: string) => {
    setEdges((prev) => prev.filter((edge) => edge.id !== edgeId));
    setSelectedEdgeId((prev) => (prev === edgeId ? null : prev));
  }, []);

  // 노드 삭제
  const deleteNode = useCallback(
    (nodeId: string) => {
      // 노드 삭제
      setNodes((prev) => prev.filter((node) => node.id !== nodeId));
      // 연결된 엣지도 함께 삭제
      setEdges((prev) =>
        prev.filter(
          (edge) => edge.sourceId !== nodeId && edge.targetId !== nodeId
        )
      );
      // 선택 해제
      if (selectedNodeId === nodeId) {
        setSelectedNodeId(null);
      }
    },
    [selectedNodeId]
  );

  // 엣지 클릭 핸들러
  const handleEdgeClick = (e: React.MouseEvent, edgeId: string) => {
    e.stopPropagation();
    setSelectedEdgeId(edgeId);
    setSelectedNodeId(null);
  };

  // 포트 클릭 핸들러
  const handlePortClick = (e: React.MouseEvent, nodeId: string, port: Port) => {
    e.stopPropagation();

    if (connectingFrom) {
      // 연결 완료
      handleCompleteConnection(nodeId, port);
    } else {
      // 연결 시작
      handleStartConnecting(nodeId, port);
    }
  };

  // 포트 위치 계산 (임시 연결선용)
  const getPortPosition = (node: NodeType, port: Port) => {
    const NODE_WIDTH = 300;
    const NODE_HEIGHT = 50;

    switch (port) {
      case "top":
        return { x: node.x + NODE_WIDTH / 2, y: node.y };
      case "bottom":
        return { x: node.x + NODE_WIDTH / 2, y: node.y + NODE_HEIGHT };
      case "left":
        return { x: node.x, y: node.y + NODE_HEIGHT / 2 };
      case "right":
        return { x: node.x + NODE_WIDTH, y: node.y + NODE_HEIGHT / 2 };
    }
  };

  // ESC 키로 연결 취소, Delete/Backspace로 엣지/노드 삭제
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (connectingFrom) {
          setConnectingFrom(null);
        } else if (selectedEdgeId) {
          setSelectedEdgeId(null);
        } else if (selectedNodeId) {
          setSelectedNodeId(null);
        }
      }
      if (e.key === "Delete" || e.key === "Backspace") {
        if (selectedEdgeId) {
          deleteEdge(selectedEdgeId);
        } else if (selectedNodeId) {
          deleteNode(selectedNodeId);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [connectingFrom, selectedEdgeId, selectedNodeId, deleteEdge, deleteNode]);

  return (
    <div style={{ width: "100vw", height: "100vh", position: "relative" }}>
      <svg
        ref={svgRef}
        width="100%"
        height="100%"
        onClick={handleAddNode}
        onMouseMove={handleMouseMove} // 드래그 이동 감지
        onMouseUp={handleMouseUp} // 드래그 종료 감지
        onMouseLeave={handleMouseUp} // 화면 밖으로 나갔을 때도 드래그 종료
      >
        <defs>
          <pattern
            id="grid"
            width="10"
            height="10"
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
        {edges.map((edge) => {
          const sourceNode = nodes.find((n) => n.id === edge.sourceId);
          const targetNode = nodes.find((n) => n.id === edge.targetId);

          if (!sourceNode || !targetNode) return null;

          return (
            <Edge
              key={edge.id}
              edge={edge}
              sourceNode={sourceNode}
              targetNode={targetNode}
              isSelected={selectedEdgeId === edge.id}
              onClick={(e) => handleEdgeClick(e, edge.id)}
            />
          );
        })}

        {/* 연결 중인 경우 임시 연결선 표시 */}
        {connectingFrom &&
          (() => {
            const sourceNode = nodes.find(
              (n) => n.id === connectingFrom.nodeId
            );
            if (!sourceNode) return null;

            const sourcePos = getPortPosition(sourceNode, connectingFrom.port);
            const targetX = tempMousePos.x;
            const targetY = tempMousePos.y;

            const dx = targetX - sourcePos.x;
            const dy = targetY - sourcePos.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            const offset = Math.max(distance * 0.4, 50);

            // 출발 방향에 따른 제어점 계산
            let controlPoint1X: number;
            let controlPoint1Y: number;

            switch (connectingFrom.port) {
              case "top":
                controlPoint1X = sourcePos.x;
                controlPoint1Y = sourcePos.y - offset;
                break;
              case "bottom":
                controlPoint1X = sourcePos.x;
                controlPoint1Y = sourcePos.y + offset;
                break;
              case "left":
                controlPoint1X = sourcePos.x - offset;
                controlPoint1Y = sourcePos.y;
                break;
              case "right":
                controlPoint1X = sourcePos.x + offset;
                controlPoint1Y = sourcePos.y;
                break;
            }

            // 마우스 위치 방향으로 제어점 계산
            const controlPoint2X = targetX - dx * 0.3;
            const controlPoint2Y = targetY - dy * 0.3;

            const pathData = `M ${sourcePos.x} ${sourcePos.y} 
                            C ${controlPoint1X} ${controlPoint1Y}, 
                              ${controlPoint2X} ${controlPoint2Y}, 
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
        {nodes.map((node) => (
          <Node
            key={node.id}
            node={node}
            onMouseDown={handleNodeMouseDown}
            onPortClick={handlePortClick}
            isConnectingMode={connectingFrom !== null}
            isSelected={selectedNodeId === node.id}
          />
        ))}
      </svg>
    </div>
  );
};

export default Canvas;
