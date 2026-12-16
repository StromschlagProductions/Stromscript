fn main() {
    let attributes =
        tauri_build::Attributes::new().app_manifest(tauri_build::AppManifest::new().commands(&[
            "native_info",
            "native_open",
            "native_choose_save",
            "native_write",
            "native_write_export",
            "native_backups",
            "native_read_backup",
        ]));
    tauri_build::try_build(attributes)
        .expect("STROMSCRIPT-Berechtigungen konnten nicht erstellt werden");
}
