import React from "react";

export type Node = {
  id: string;
  x: number;
  y: number;
};

type Props = {
  node: Node;
  onMouseDown: (e: React.MouseEvent<SVGGElement>, id: string) => void;
};

const Node = ({ node, onMouseDown }: Props) => {
  return (
    <g
      transform={`translate(${node.x}, ${node.y})`}
      style={{ cursor: "move" }}
      onMouseDown={(e) => onMouseDown(e, node.id)}
    >
      <rect width={300} height={50} fill="red" stroke="black" strokeWidth={1} />
      <circle cx={150} cy={0} r={5} fill="yellow" stroke="black" />
      <circle cx={150} cy={50} r={5} fill="yellow" stroke="black" />
      <circle cx={0} cy={25} r={5} fill="yellow" stroke="black" />
      <circle cx={300} cy={25} r={5} fill="yellow" stroke="black" />
    </g>
  );
};

export default Node;
