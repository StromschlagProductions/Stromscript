cmake_minimum_required(VERSION 3.21)
project(Stromscript VERSION 0.4.2 LANGUAGES C CXX)
set(CMAKE_CXX_STANDARD 17)
set(CMAKE_AUTOMOC ON)
if(MSVC)
  add_compile_options(/utf-8 /permissive-)
endif()
find_package(Qt6 6.5 REQUIRED COMPONENTS Widgets Test PrintSupport Xml)
add_library(studio STATIC src/document.cpp src/editor.cpp src/window.cpp src/production.cpp src/project.cpp src/management.cpp src/import.cpp third_party/miniz/miniz_tinfl.c)
target_include_directories(studio PUBLIC src)
target_link_libraries(studio PUBLIC Qt6::Widgets Qt6::PrintSupport Qt6::Xml)
qt_add_resources(studio typefaces PREFIX "/" FILES
  fonts/CourierPrime-Regular.ttf fonts/CourierPrime-Bold.ttf
  fonts/CourierPrime-Italic.ttf fonts/CourierPrime-BoldItalic.ttf)
add_executable(Stromscript WIN32 src/main.cpp)
target_link_libraries(Stromscript PRIVATE studio)
enable_testing()
add_executable(writing_tests tests/writing.cpp)
target_link_libraries(writing_tests PRIVATE studio Qt6::Test)
if(WIN32)
  set(STROM_TEST_PLATFORM windows:fontengine=freetype)
else()
  set(STROM_TEST_PLATFORM offscreen)
endif()
add_test(NAME writing COMMAND writing_tests -platform ${STROM_TEST_PLATFORM})

qt_add_resources(studio branding PREFIX "/" FILES assets/stromschlag-audio-logo-white.png)

qt_add_resources(studio contracts PREFIX "/" FILES shared/studio.json shared/fixtures/studio-v1.json shared/fixtures/studio-042.json shared/fixtures/timeline-v1.json shared/fixtures/legacy-roles-v1.json shared/fixtures/import041/v41.fadein shared/fixtures/import041/v42.fadein shared/fixtures/import041/v50.fadein shared/fixtures/import041/sample.fdx)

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
 shared/icons/casting.svg shared/icons/cover.svg shared/icons/reports.svg)
