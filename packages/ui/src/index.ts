// Design systém Caravanixu: tokeny, komponenty, ikony.
// Styl se importuje zvlášť: `import "@caravanix/ui/styles.css"` (písmo, tokeny, základ, komponenty).
// Komponenty nemají žádný text natvrdo; všechny texty přicházejí jako props ze souborů jazyka.
export * from "./tokens.ts";
export * from "./number.ts";
export * from "./theme.ts";
export * from "./icons.tsx";
export * from "./logo.ts";
export { Logo, type LogoProps } from "./components/Logo.tsx";
export { Button, type ButtonProps } from "./components/Button.tsx";
export { NumberField, type NumberFieldProps } from "./components/NumberField.tsx";
export { SegmentedControl, type SegmentedControlProps, type SegmentOption } from "./components/SegmentedControl.tsx";
export { Slider, type SliderProps, type SliderMark } from "./components/Slider.tsx";
export { Notice, STATUS_ICON, type NoticeProps, type Status } from "./components/Notice.tsx";
export { ResultCard, type ResultCardProps, type ResultValue } from "./components/ResultCard.tsx";
export { DataTable, type DataTableProps, type DataColumn } from "./components/DataTable.tsx";
export { SiteHeader, ThemeToggle, type SiteHeaderProps, type ThemeToggleProps, type HeaderSearchProps, type NavItem } from "./components/SiteHeader.tsx";
export { SiteFooter, type SiteFooterProps } from "./components/SiteFooter.tsx";
export { ShareCard, type ShareCardProps } from "./components/ShareCard.tsx";
export { ExamplePicker, type ExamplePickerProps, type ExampleItem } from "./components/ExamplePicker.tsx";
export { TankGauge, type TankGaugeProps } from "./components/TankGauge.tsx";
export { BarList, type BarListProps, type BarRow, type BarTone } from "./components/BarList.tsx";
export { Badge, type BadgeProps, type BadgeTone } from "./components/Badge.tsx";
export { TextField, type TextFieldProps } from "./components/TextField.tsx";
export { Stepper, type StepperProps } from "./components/Stepper.tsx";
export { OptionTiles, type OptionTilesProps, type OptionTile } from "./components/OptionTiles.tsx";
export { SegmentBar, type SegmentBarProps, type SegmentPart } from "./components/SegmentBar.tsx";
export { TilePicker, type TilePickerProps, type PickerTile, type PickerFilter } from "./components/TilePicker.tsx";
export { FuseBox, type FuseBoxProps, type FuseSlot } from "./components/FuseBox.tsx";
export { AxleLoadView, type AxleLoadViewProps, type AxleReadout, type AxleItem, type AxleState } from "./components/AxleLoadView.tsx";
export { ResultDock, type ResultDockProps } from "./components/ResultDock.tsx";
export { FoldSection, type FoldSectionProps } from "./components/FoldSection.tsx";
export { ItemRow, type ItemRowProps } from "./components/ItemRow.tsx";
export { UndoNotice, type UndoNoticeProps } from "./components/UndoNotice.tsx";
export { Comic, type ComicProps, type ComicPanel, type ComicBubble } from "./components/Comic.tsx";
export { WaterDays, type WaterDaysProps, type WaterTank, type WaterDay } from "./components/WaterDays.tsx";
export { WallSection, type WallSectionProps, type WallLayer, type WallLayerKind } from "./components/WallSection.tsx";
export * from "./shareImage.ts";
