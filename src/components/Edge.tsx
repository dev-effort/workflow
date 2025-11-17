import React from "react";
import type { Node as NodeType } from "./Node";

export type Edge = {
  id: string;
  sourceId: string;
  targetId: string;
  sourcePort: "top" | "bottom" | "left" | "right";
  targetPort: "top" | "bottom" | "left" | "right";
};

type Props = {
  edge: Edge;
  sourceNode: NodeType;
  targetNode: NodeType;
  isSelected?: boolean;
  onClick?: (e: React.MouseEvent) => void;
};

const NODE_WIDTH = 300;
const NODE_HEIGHT = 50;

// 포트 위치 계산
const getPortPosition = (
  node: NodeType,
  port: "top" | "bottom" | "left" | "right"
) => {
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

const Edge = ({ edge, sourceNode, targetNode, isSelected, onClick }: Props) => {
  const sourcePos = getPortPosition(sourceNode, edge.sourcePort);
  const targetPos = getPortPosition(targetNode, edge.targetPort);

  // 베지어 곡선을 위한 제어점 계산
  const dx = targetPos.x - sourcePos.x;
  const dy = targetPos.y - sourcePos.y;
  const distance = Math.sqrt(dx * dx + dy * dy);

  // 거리에 비례하여 제어점 오프셋 계산 (최소값 보장)
  const offset = Math.max(distance * 0.4, 50);

  // 출발 방향에 따른 제어점 계산
  let controlPoint1X: number;
  let controlPoint1Y: number;

  switch (edge.sourcePort) {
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

  // 도착 방향에 따른 제어점 계산
  let controlPoint2X: number;
  let controlPoint2Y: number;

  switch (edge.targetPort) {
    case "top":
      controlPoint2X = targetPos.x;
      controlPoint2Y = targetPos.y - offset;
      break;
    case "bottom":
      controlPoint2X = targetPos.x;
      controlPoint2Y = targetPos.y + offset;
      break;
    case "left":
      controlPoint2X = targetPos.x - offset;
      controlPoint2Y = targetPos.y;
      break;
    case "right":
      controlPoint2X = targetPos.x + offset;
      controlPoint2Y = targetPos.y;
      break;
  }

  const pathData = `M ${sourcePos.x} ${sourcePos.y} 
                    C ${controlPoint1X} ${controlPoint1Y}, 
                      ${controlPoint2X} ${controlPoint2Y}, 
                      ${targetPos.x} ${targetPos.y}`;

  return (
    <g>
      {/* 화살표 마커 정의 */}
      <defs>
        <marker
          id={`arrowhead-${edge.id}`}
          markerWidth="12"
          markerHeight="12"
          refX="12"
          refY="6"
          orient="auto"
          markerUnits="userSpaceOnUse"
        >
          <path
            d="M 0 0 L 12 6 L 0 12 Z"
            fill={isSelected ? "#2196f3" : "#666"}
            stroke="none"
          />
        </marker>
      </defs>
      {/* 클릭 가능한 영역을 넓히기 위한 투명한 path */}
      <path
        d={pathData}
        fill="none"
        stroke="transparent"
        strokeWidth="10"
        style={{ cursor: "pointer", pointerEvents: "all" }}
        onClick={onClick}
      />
      {/* 실제 보이는 연결선 */}
      <path
        d={pathData}
        fill="none"
        stroke={isSelected ? "#2196f3" : "#666"}
        strokeWidth={isSelected ? 3 : 2}
        markerEnd={`url(#arrowhead-${edge.id})`}
        style={{ pointerEvents: "none" }}
      />
    </g>
  );
};

export default Edge;
