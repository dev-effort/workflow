import React from "react";

export type Node = {
  id: string;
  x: number;
  y: number;
};

type Port = "top" | "bottom" | "left" | "right";

type Props = {
  node: Node;
  onMouseDown: (e: React.MouseEvent<SVGGElement>, id: string) => void;
  onPortClick?: (e: React.MouseEvent, nodeId: string, port: Port) => void;
  isConnectingMode?: boolean;
  isSelected?: boolean;
};

const Node = ({
  node,
  onMouseDown,
  onPortClick,
  isConnectingMode,
  isSelected,
}: Props) => {
  const handlePortClick = (e: React.MouseEvent, port: Port) => {
    e.stopPropagation();
    if (onPortClick) {
      onPortClick(e, node.id, port);
    }
  };

  return (
    <g
      transform={`translate(${node.x}, ${node.y})`}
      style={{ cursor: "move" }}
      onMouseDown={(e) => onMouseDown(e, node.id)}
    >
      <rect
        width={300}
        height={50}
        fill="red"
        stroke={isSelected ? "#2196f3" : "black"}
        strokeWidth={isSelected ? 3 : 1}
      />
      {/* 상단 포인트 */}
      <circle
        cx={150}
        cy={0}
        r={5}
        fill="yellow"
        stroke="black"
        style={{
          cursor: "crosshair",
          pointerEvents: "all",
          opacity: isConnectingMode ? 1 : 0.7,
        }}
        onClick={(e) => handlePortClick(e, "top")}
      />
      {/* 하단 포인트 */}
      <circle
        cx={150}
        cy={50}
        r={5}
        fill="yellow"
        stroke="black"
        style={{
          cursor: "crosshair",
          pointerEvents: "all",
          opacity: isConnectingMode ? 1 : 0.7,
        }}
        onClick={(e) => handlePortClick(e, "bottom")}
      />
      {/* 좌측 포인트 */}
      <circle
        cx={0}
        cy={25}
        r={5}
        fill="yellow"
        stroke="black"
        style={{
          cursor: "crosshair",
          pointerEvents: "all",
          opacity: isConnectingMode ? 1 : 0.7,
        }}
        onClick={(e) => handlePortClick(e, "left")}
      />
      {/* 우측 포인트 */}
      <circle
        cx={300}
        cy={25}
        r={5}
        fill="yellow"
        stroke="black"
        style={{
          cursor: "crosshair",
          pointerEvents: "all",
          opacity: isConnectingMode ? 1 : 0.7,
        }}
        onClick={(e) => handlePortClick(e, "right")}
      />
    </g>
  );
};

export default Node;
