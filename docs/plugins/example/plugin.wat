(module
  (import "stromscript" "memory" (memory 16 256))
  (import "stromscript" "emit" (func $emit (param i32 i32)))
  (export "memory" (memory 0))
  (data (i32.const 4096) "\7b\22\6f\70\22\3a\22\72\65\67\69\73\74\65\72\22\2c\22\65\6e\74\72\79\22\3a\7b\22\69\64\22\3a\22\6e\6f\74\65\73\22\2c\22\6b\69\6e\64\22\3a\22\6e\61\76\69\67\61\74\69\6f\6e\22\2c\22\6c\61\62\65\6c\22\3a\22\42\65\69\73\70\69\65\6c\6e\6f\74\69\7a\22\2c\22\76\69\65\77\22\3a\7b\22\74\69\74\6c\65\22\3a\22\45\69\67\65\6e\65\20\4e\6f\74\69\7a\22\2c\22\74\65\78\74\22\3a\22\44\69\65\73\65\73\20\42\65\69\73\70\69\65\6c\20\73\70\65\69\63\68\65\72\74\20\6e\75\72\20\65\69\67\65\6e\65\20\6c\6f\6b\61\6c\65\20\44\61\74\65\6e\2e\22\2c\22\66\69\65\6c\64\73\22\3a\5b\7b\22\6b\65\79\22\3a\22\6e\6f\74\65\22\2c\22\6c\61\62\65\6c\22\3a\22\4e\6f\74\69\7a\22\2c\22\6b\69\6e\64\22\3a\22\74\65\78\74\61\72\65\61\22\7d\5d\7d\7d\7d")
  (func (export "allocate") (param i32) (result i32) i32.const 32768)
  (func (export "handle") (param $ptr i32) (param $length i32)
    ;; Hostevents are compact JSON: {"type":"activate",…}.
    ;; Register once on activate; ignore validate/command/response/deactivate.
    (if (i32.and (i32.gt_u (local.get $length) (i32.const 9))
      (i32.eq (i32.load8_u (i32.add (local.get $ptr) (i32.const 9))) (i32.const 97)))
      (then i32.const 4096 i32.const 236 call $emit))))
