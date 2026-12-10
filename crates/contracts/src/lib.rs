pub mod api;
pub mod ast;
pub mod diagnostic;
pub mod limits;
pub mod source;
pub mod trace;
mod validation;

pub use validation::{json_len_within, ContractError};

use schemars::JsonSchema;
use serde::{Deserialize, Deserializer, Serialize};

#[derive(Clone, Copy, Debug, Eq, PartialEq, Deserialize, Serialize, JsonSchema)]
pub enum ContractVersion {
    #[serde(rename = "0.1")]
    V0_1,
}

pub const CONTRACT_VERSION: ContractVersion = ContractVersion::V0_1;

#[derive(Clone, Copy, Debug, Eq, PartialEq, Deserialize, Serialize, JsonSchema)]
pub enum Edition {
    #[serde(rename = "2021")]
    Rust2021,
}

// Nullable contract fields must be present even when their value is null.
fn required_nullable<'de, D, T>(deserializer: D) -> Result<Option<T>, D::Error>
where
    D: Deserializer<'de>,
    T: Deserialize<'de>,
{
    Option::<T>::deserialize(deserializer)
}
