import type { Node } from "../types/workflow";

interface WorkflowNodeProps {
  node: Node;
  isSelected: boolean;
  isConnecting: boolean;
  isConnectingMode: boolean; // 다른 노드에서 연결을 시작한 상태인지
  onMouseDown: (e: React.MouseEvent) => void;
  onStartConnecting: () => void;
  onCompleteConnection: () => void;
}

function WorkflowNode({
  node,
  isSelected,
  isConnecting,
  isConnectingMode,
  onMouseDown,
  onStartConnecting,
  onCompleteConnection,
}: WorkflowNodeProps) {
  // 노드 타입에 따른 색상 결정
  const getNodeColor = () => {
    switch (node.type) {
      case "start":
        return "#4caf50";
      case "end":
        return "#f44336";
      case "decision":
        return "#ff9800";
      default:
        return "#2196f3";
    }
  };

  const nodeColor = getNodeColor();

  // 우클릭 핸들러 (연결 시작)
  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    onStartConnecting();
  };

  // 클릭 핸들러 (연결 모드일 때는 연결 완료)
  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isConnectingMode && !isConnecting) {
      onCompleteConnection();
    }
  };

  return (
    <g
      transform={`translate(${node.x}, ${node.y})`}
      onMouseDown={onMouseDown}
      onClick={handleClick}
      onContextMenu={handleContextMenu}
      style={{ cursor: "move" }}
    >
      {/* 노드 박스 */}
      <rect
        width={node.width}
        height={node.height}
        rx={8}
        fill={nodeColor}
        stroke={isSelected ? "#000" : "none"}
        strokeWidth={isSelected ? 3 : 0}
        opacity={isConnecting ? 0.7 : 1}
      />

      {/* 노드 텍스트 */}
      <text
        x={node.width / 2}
        y={node.height / 2}
        textAnchor="middle"
        dominantBaseline="middle"
        fill="white"
        fontSize="14"
        fontWeight="500"
        pointerEvents="none"
      >
        {node.label}
      </text>

      {/* 연결 포인트 (상단) - 연결 완료용 */}
      <circle
        cx={node.width / 2}
        cy={0}
        r={5}
        fill={nodeColor}
        stroke="white"
        strokeWidth="2"
        style={{
          cursor: isConnectingMode && !isConnecting ? "crosshair" : "default",
          pointerEvents: isConnectingMode && !isConnecting ? "all" : "none",
          opacity: isConnectingMode && !isConnecting ? 1 : 0.5,
        }}
        onClick={(e) => {
          e.stopPropagation();
          if (isConnectingMode && !isConnecting) {
            onCompleteConnection();
          }
        }}
      />

      {/* 연결 포인트 (하단) - 연결 시작용 */}
      <circle
        cx={node.width / 2}
        cy={node.height}
        r={5}
        fill={nodeColor}
        stroke="white"
        strokeWidth="2"
        style={{
          cursor: !isConnectingMode ? "crosshair" : "default",
          pointerEvents: !isConnectingMode ? "all" : "none",
          opacity: !isConnectingMode ? 1 : 0.5,
        }}
        onClick={(e) => {
          e.stopPropagation();
          if (!isConnectingMode) {
            onStartConnecting();
          }
        }}
      />
    </g>
  );
}

export default WorkflowNode;
