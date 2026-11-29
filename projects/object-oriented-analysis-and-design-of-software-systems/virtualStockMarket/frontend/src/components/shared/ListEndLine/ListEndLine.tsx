import './ListEndLine.css';

interface ListEndLineProps {
    message: string;
}

function ListEndLine({ message }: ListEndLineProps) {
    return <p className="list-end-line">{message}</p>;
}

export default ListEndLine;
