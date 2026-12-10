import List from "./component";
import ListItem from "./components/item";

export * from "./types";

export default Object.assign(List, {
    Item: ListItem,
});
