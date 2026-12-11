<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class Note extends Model
{
    use HasFactory, SoftDeletes;
    protected $fillable = [
        'course_id',
        'text',
    ];

    public function course(): BelongsTo {
        return $this->belongsTo(Course::class);
    }
}
