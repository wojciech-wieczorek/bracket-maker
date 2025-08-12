import { useCallback, useState } from "react";
import "./App.css";

function App() {
  const [size, setSize] = useState(null);
  const [names, setNames] = useState([]);

  const handleSizeSubmit = useCallback(
    (event) => {
      event.preventDefault();
      const selectedSize = parseInt(event.target.elements["size-select"].value);
      setSize(parseInt(selectedSize));
    },
    [setSize]
  );

  const handleNamesSubmit = useCallback(
    (event) => {
      event.preventDefault();
      const inputs = event.target.querySelectorAll("input");
      const names = Array.from(inputs).map(
        (input) => input.value.trim() || <wbr></wbr>
      );
      setNames(names);
    },
    [setNames]
  );

  if (size === null)
    return (
      <>
        <h1 className="text-4xl my-2">Bracket generator</h1>

        <h2 className="text-xl my-1">Choose the size of the bracket</h2>
        <form id="bracket-size-form" onSubmit={handleSizeSubmit} method="post">
          <label htmlFor="size-select" className="text-lg my-1">
            Number of entries:
          </label>
          <select
            className="bg-gray-600 hover:bg-gray-500 p-1 mx-1 my-1 rounded-sm"
            name="size-select"
            id="size-select"
          >
            <option value="16">16</option>
            <option value="32">32</option>
            <option value="64">64</option>
            <option value="128">128</option>
          </select>
          <br />
          <button
            className="bg-gray-600 hover:bg-gray-500 my-1 px-3 py-1 rounded-full"
            type="submit"
            form="bracket-size-form"
          >
            Generate entries
          </button>
        </form>
      </>
    );

  if (names.length === 0)
    return (
      <>
        <h1 className="text-3xl my-2">Input names</h1>

        <h2 className="text-xl my-1">Enter 1st round entries</h2>
        <form id="node-names-form" onSubmit={handleNamesSubmit}>
          {Array.from({ length: size / 2 }).map((_, i) => (
            <div key={i}>
              <input
                key={`input-${i * 2 + 1}`}
                id={`node-${i * 2 + 1}-input`}
                name={`node-${i * 2 + 1}-input`}
                type="text"
                placeholder={`Node ${i * 2 + 1}`}
                className="border border-gray-300 rounded-xl p-2 m-1"
                autoFocus={i === 0}
              />
              <span key={`span-${i}`}>vs</span>
              <input
                key={`input-${i * 2 + 2}`}
                id={`node-${i * 2 + 2}-input`}
                name={`node-${i * 2 + 2}-input`}
                type="text"
                placeholder={`Node ${i * 2 + 2}`}
                className="border border-gray-300 rounded-xl p-2 m-1"
                autoFocus={i === 0}
              />
            </div>
          ))}
          <br />
          <button
            className="bg-gray-600 hover:bg-gray-500 my-1 px-3 py-1 rounded-full"
            type="submit"
            form="node-names-form"
          >
            Generate bracket
          </button>
        </form>
      </>
    );

  if (names.length === size) return <Bracket size={size} names={names} />;

  return "Something went wrong. Please try again.";
}

const Bracket = ({ size, names }) => {
  const [nodes, setNodes] = useState(() => {
    const addParentNodeLeft = (columnNo, orderNo) => {
      if (columnNo < 0) {
        return null;
      }

      const firstParent = addParentNodeLeft(columnNo - 1, orderNo * 2);
      const secondParent = addParentNodeLeft(columnNo - 1, orderNo * 2 + 1);

      const index = `col-${columnNo}-${orderNo}`;

      nodes[index] = {
        parents: [firstParent, secondParent],
        child: `col-${columnNo + 1}-${Math.floor(orderNo / 2)}`,
        content: columnNo === 0 ? names[columnNo + orderNo] : <wbr></wbr>,
        column: columnNo,
        order: orderNo,
        winner: false,
      };

      return index;
    };

    const addParentNodeRight = (columnNo, orderNo) => {
      if (columnNo > Math.log2(size) * 2) {
        return null;
      }

      const firstParent = addParentNodeRight(columnNo + 1, orderNo * 2);
      const secondParent = addParentNodeRight(columnNo + 1, orderNo * 2 + 1);

      const index = `col-${columnNo}-${orderNo}`;

      nodes[index] = {
        parents: [firstParent, secondParent],
        child: `col-${columnNo - 1}-${Math.floor(orderNo / 2)}`,
        content:
          columnNo === Math.log2(size) * 2 ? (
            names[columnNo + orderNo]
          ) : (
            <wbr></wbr>
          ),
        column: columnNo,
        order: orderNo,
        winner: false,
      };

      return index;
    };

    const nodes = {};
    const midPoint = Math.log2(size);

    const leftParent = addParentNodeLeft(midPoint - 1, 0);
    const rightParent = addParentNodeRight(midPoint + 1, 0);

    const index = `col-${midPoint}-0`;

    nodes[index] = {
      parents: [leftParent, rightParent],
      child: null,
      content: <wbr></wbr>,
      column: midPoint,
      order: 0,
      winner: false,
      final: true,
    };

    return nodes;
  }, [size, names]);

  const setAsWinner = useCallback(
    (index) => {
      const nodesCopy = { ...nodes };

      nodesCopy[index].winner = !nodesCopy[index].winner;

      if (nodesCopy[index].final) {
        setNodes(nodesCopy);
        return;
      }

      if (nodesCopy[index].winner) {
      }

      if (!nodes[nodes[index].child].final) {
        nodesCopy[
          `col-${nodes[index].column}-${
            nodes[index].order % 2 === 0
              ? nodes[index].order + 1
              : nodes[index].order - 1
          }`
        ].winner = false;

        const clearChildren = (nodeIndex) => {
          nodesCopy[nodeIndex].content = <wbr></wbr>;
          nodesCopy[nodeIndex].winner = false;

          if (nodesCopy[nodeIndex].child)
            clearChildren(nodesCopy[nodeIndex].child);
        };

        clearChildren(nodesCopy[index].child);
      } else {
        nodesCopy[
          `col-${
            nodes[index].column < Math.log2(size)
              ? nodes[index].column + 2
              : nodes[index].column - 2
          }-0`
        ].winner = false;
        console.log(nodesCopy);
      }
      nodesCopy[nodes[index].child].content = nodes[index].content;
      setNodes(nodesCopy);
    },
    [nodes, setNodes]
  );

  const Node = ({ index, attributes, setAsWinner }) => {
    return (
      <button
        className={`border rounded-xl m-1 w-46 cursor-pointer
          ${
            attributes.winner
              ? "border-green-400 border-3"
              : "border-gray-400 hover:border-gray-100"
          }
          ${attributes.final ? "text-4xl p-3 w-60" : "text-xl p-2"}
          ${attributes.final && attributes.winner ? "border-yellow-400" : ""}`}
        onClick={() => setAsWinner(index)}
      >
        {attributes.content}
      </button>
    );
  };

  return (
    <>
      <div className="flex">
        {Array.from({ length: 2 * Math.log2(size) + 1 }).map(
          (_, columnIndex) => (
            <div
              className="flex flex-col justify-around gap-4"
              key={columnIndex}
            >
              {Object.entries(nodes)
                .filter((n) => {
                  return n[1].column === columnIndex;
                })
                .map((attributes, i) => {
                  return (
                    <Node
                      index={attributes[0]}
                      attributes={attributes[1]}
                      setAsWinner={setAsWinner}
                      key={i}
                    />
                  );
                })}
            </div>
          )
        )}
      </div>
    </>
  );
};

export default App;
