import Picker, { type PickerItem } from "./Picker";

// Two steps: pick a group (opening family or trap opening), then a line in it.
type Props = {
  label: string;
  groupLabel: string;
  group: string;
  lineId: string;
  groups: PickerItem[];
  lines: PickerItem[];
  anyLabel: string;
  onGroup: (group: string) => void;
  onLine: (id: string) => void;
  sorts: { value: string; label: string }[];
  sort: string;
  onSort: (value: string) => void;
};

export default function LinePicker(props: Props) {
  return (
    <div className="flex flex-col gap-3">
      <Picker
        label={props.label}
        value={props.group}
        items={props.groups}
        emptyLabel={props.groupLabel}
        onChange={props.onGroup}
        sorts={props.sorts}
        sort={props.sort}
        onSort={props.onSort}
      />

      {props.group && (
        <Picker
          label="Variation"
          value={props.lineId}
          items={props.lines}
          emptyLabel={props.anyLabel}
          onChange={props.onLine}
        />
      )}
    </div>
  );
}
