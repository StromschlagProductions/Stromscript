fn main() {
    let attributes =
        tauri_build::Attributes::new().app_manifest(tauri_build::AppManifest::new().commands(&[
            "native_output_font",
            "native_info",
            "native_ollama_settings",
            "native_ollama_status",
            "native_ollama_configure",
            "native_ollama_prepare",
            "native_ollama_generate",
            "native_ollama_cancel",
            "native_ollama_shutdown",
            "native_open",
            "native_choose_save",
            "native_write",
            "native_write_export",
            "native_backups",
            "native_read_backup",
            "native_drive_configuration",
            "native_drive_configure",
            "native_drive_authorize",
            "native_drive_cancel",
            "native_drive_accept",
            "native_drive_disconnect",
            "native_drive_pick_folder",
        ]));
    tauri_build::try_build(attributes)
        .expect("STROMSCRIPT-Berechtigungen konnten nicht erstellt werden");
}
