import { registerRootComponent } from "expo";
// Muss auf oberster Ebene geladen werden, damit die Hintergrundaufgabe auch nach einem App-Neustart bekannt ist.
import "./src/features/live-position/livePositionTask";
import { App } from "./src/App";

registerRootComponent(App);
