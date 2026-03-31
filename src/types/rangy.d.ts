declare module "rangy" {
  export interface RangySelection {
    removeAllRanges(): void;
    addRange(range: Range): void;
    getRangeAt(index: number): Range;
    rangeCount: number;
  }

  export interface RangyStatic {
    initialized: boolean;
    init(): void;
    getSelection(): RangySelection;
    createTextRange(): any;
  }

  const rangy: RangyStatic;
  export default rangy;
}

declare module "rangy/lib/rangy-textrange" {
  // TextRange module types
}
