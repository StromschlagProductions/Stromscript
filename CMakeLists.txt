cmake_minimum_required(VERSION 3.21)
project(Stromscript VERSION 0.6.4 LANGUAGES C CXX)
set(CMAKE_CXX_STANDARD 17)
set(CMAKE_AUTOMOC ON)
if(MSVC)
  add_compile_options("$<$<COMPILE_LANGUAGE:C,CXX>:/utf-8>" "$<$<COMPILE_LANGUAGE:CXX>:/permissive->")
endif()
find_package(Qt6 6.5 REQUIRED COMPONENTS Widgets Test PrintSupport Xml Network)
add_library(studio STATIC src/document.cpp src/editor.cpp src/window.cpp src/production.cpp src/project.cpp src/management.cpp src/appearance.cpp src/ui_proof.cpp src/cover.cpp src/import.cpp src/drive_protocol.cpp src/drive_client.cpp src/drive_layout.cpp src/drive_workspace.cpp third_party/miniz/miniz_tinfl.c)
target_include_directories(studio PUBLIC src)
target_link_libraries(studio PUBLIC Qt6::Widgets Qt6::PrintSupport Qt6::Xml Qt6::Network)
qt_add_resources(studio typefaces PREFIX "/" FILES
  fonts/Selawik-Bold.ttf fonts/CourierPrime-Regular.ttf fonts/CourierPrime-Bold.ttf
  fonts/CourierPrime-Italic.ttf fonts/CourierPrime-BoldItalic.ttf)
add_executable(Stromscript WIN32 src/main.cpp)
target_link_libraries(Stromscript PRIVATE studio)
if(WIN32)
  enable_language(RC)
  configure_file(src/stromscript.rc.in stromscript.rc @ONLY)
  target_sources(Stromscript PRIVATE "${CMAKE_CURRENT_BINARY_DIR}/stromscript.rc")
  target_link_libraries(studio PUBLIC dwmapi shell32 crypt32)
endif()
enable_testing()
add_executable(writing_tests tests/writing.cpp)
target_link_libraries(writing_tests PRIVATE studio Qt6::Test)
if(WIN32)
  set(STROM_TEST_PLATFORM windows:fontengine=freetype)
else()
  set(STROM_TEST_PLATFORM offscreen)
endif()
add_test(NAME writing COMMAND writing_tests -platform ${STROM_TEST_PLATFORM} -o "${CMAKE_CURRENT_BINARY_DIR}/writing-results.txt,txt")

qt_add_resources(studio branding PREFIX "/" FILES assets/stromschlag-audio-logo-white.png assets/stromscript.ico assets/stromscript-icon.png)

qt_add_resources(studio contracts PREFIX "/" FILES shared/studio.json shared/toolbar.json shared/cover-classic.json shared/fixtures/pages-061.json shared/fixtures/writing-061.json shared/fixtures/workflow-06.json shared/fixtures/sync-v1.json shared/fixtures/studio-v1.json shared/fixtures/studio-042.json shared/fixtures/cover-043.json shared/fixtures/timeline-v1.json shared/fixtures/legacy-roles-v1.json shared/fixtures/import041/v41.fadein shared/fixtures/import041/v42.fadein shared/fixtures/import041/v50.fadein shared/fixtures/import041/sample.fdx shared/fixtures/import043/multiline.fadein shared/fixtures/import043/title-image.fadein)

qt_add_resources(studio studioicons PREFIX "/" FILES
 shared/icons/new.svg
 shared/icons/open.svg
 shared/icons/save.svg
 shared/icons/undo.svg
 shared/icons/redo.svg
 shared/icons/print.svg
 shared/icons/pdf.svg
 shared/icons/focus.svg
 shared/icons/bold.svg
 shared/icons/italic.svg
 shared/icons/underline.svg
 shared/icons/search.svg
 shared/icons/casting.svg shared/icons/cover.svg shared/icons/reports.svg shared/icons/check.svg shared/icons/radio.svg shared/icons/check.png shared/icons/radio.png)

# The release configuration is generated outside the checkout; credentials never enter Git.
set(STROMSCRIPT_DRIVE_CONFIG "${CMAKE_CURRENT_SOURCE_DIR}/shared/drive-v1.json" CACHE FILEPATH "Generated public Drive configuration")
set_source_files_properties("${STROMSCRIPT_DRIVE_CONFIG}" PROPERTIES QT_RESOURCE_ALIAS "shared/drive-v1.json")
qt_add_resources(studio driveconfig PREFIX "/" FILES "${STROMSCRIPT_DRIVE_CONFIG}")

# Opt-in synthetic native keyboard/paint measurements; never part of the package.
add_executable(writing_performance EXCLUDE_FROM_ALL ci/performance/native-writing.cpp)
target_include_directories(writing_performance PRIVATE tests)
target_link_libraries(writing_performance PRIVATE studio Qt6::Test)
# B17-Vergleich: Klasse der tatsächlich verwendeten Schriftausgabe protokollieren (nur Messprogramm).
find_package(Qt6 QUIET COMPONENTS GuiPrivate)
if(TARGET Qt6::GuiPrivate)
  target_link_libraries(writing_performance PRIVATE Qt6::GuiPrivate)
  target_compile_definitions(writing_performance PRIVATE STROM_ENGINE_PROBE)
endif()

if(NOT WIN32)
  target_link_options(writing_performance PRIVATE -rdynamic)
endif()
