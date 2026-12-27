pub mod command;
pub mod object;
#[allow(non_snake_case)]
mod PlayerInterface;
#[allow(non_snake_case)]
mod RootInterface;

pub use command::{mpris_update_metadata, mpris_update_status};
pub use object::MprisHandle;
