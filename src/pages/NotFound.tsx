import { Link } from "react-router-dom";
import { StatusMessage } from "../components/StatusMessage";

export function NotFound() {
  return (
    <StatusMessage title="Page not found.">
      <Link to="/products">Go to the shop</Link>
    </StatusMessage>
  );
}
