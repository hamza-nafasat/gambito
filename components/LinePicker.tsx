import Picker, { type PickerItem } from "./Picker";

// Two steps: pick a group (opening family or trap opening), then a line in it.
type Props = {
  label: string;
  groupLabel: string;
  group: string;
  lineId: string;
  groups: string[];
  lines: PickerItem[];
  anyLabel: string;
  onGroup: (group: string) => void;
  onLine: (id: string) => void;
};

export default function LinePicker(props: Props) {
  return (
    <div className="flex flex-col gap-3">
      <Picker
        label={props.label}
        value={props.group}
        items={props.groups.map((name) => ({ id: name, name }))}
        emptyLabel={props.groupLabel}
        onChange={props.onGroup}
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
