import DataList from "./component";
import DataListItem from "./components/item";
import DataListLabel from "./components/label";
import DataListValue from "./components/value";

export * from "./types";

export default Object.assign(DataList, {
    Item: DataListItem,
    Label: DataListLabel,
    Value: DataListValue,
});
