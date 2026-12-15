import HintButton from "./HintButton";
import IconButton from "./IconButton";
import { BackIcon, ForwardIcon, MenuIcon } from "./Icons";

type Props = {
  thinking: boolean;
  hideHint: boolean;
  canBack: boolean;
  canForward: boolean;
  onHint: () => void;
  onBack: () => void;
  onForward: () => void;
  onMenu: () => void;
};

// Sticky bar for phones, where the panel's own buttons are out of reach.
export default function ActionBar(props: Props) {
  return (
    <div className="bg-panel/90 fixed inset-x-0 bottom-0 z-40 border-t border-white/10 px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-xl lg:hidden">
      <div className="mx-auto flex max-w-xl items-center gap-2">
        {!props.hideHint && (
          <HintButton compact thinking={props.thinking} onClick={props.onHint} />
        )}
        <IconButton
          label="Previous move"
          onClick={props.onBack}
          disabled={!props.canBack}
        >
          <BackIcon />
        </IconButton>
        <IconButton
          label="Next move"
          onClick={props.onForward}
          disabled={!props.canForward}
        >
          <ForwardIcon />
        </IconButton>
        <IconButton label="Settings" onClick={props.onMenu}>
          <MenuIcon />
        </IconButton>
      </div>
    </div>
  );
}
